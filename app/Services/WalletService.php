<?php

namespace App\Services;

use App\Exceptions\InsufficientCreditsException;
use App\Models\Client;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;

class WalletService
{
    public function getBalance(Client $client): int
    {
        return (int) $client->credits;
    }

    /**
     * Add credits to a client's wallet and record a transaction.
     */
    public function addCredits(
        Client $client,
        int $credits,
        string $type = Transaction::TYPE_CREDIT_PURCHASE,
        ?int $orderId = null,
        ?int $creditPackageId = null,
        string $description = '',
        array $metadata = []
    ): Transaction {
        return DB::transaction(function () use ($client, $credits, $type, $orderId, $creditPackageId, $description, $metadata) {
            $client->increment('credits', $credits);

            return Transaction::create([
                'user_id'           => $client->user_id,
                'order_id'          => $orderId,
                'credit_package_id' => $creditPackageId,
                'type'              => $type,
                'credits'           => $credits,
                'description'       => $description ?: "Added {$credits} credits",
                'status'            => 'posted',
                'metadata'          => $metadata ?: null,
            ]);
        });
    }

    /**
     * Deduct credits from a client's wallet and record a transaction.
     * Throws InsufficientCreditsException if balance is too low.
     */
    public function spendCredits(
        Client $client,
        int $credits,
        string $type = Transaction::TYPE_CREDIT_SPEND,
        ?int $orderId = null,
        string $description = '',
        array $metadata = []
    ): Transaction {
        return DB::transaction(function () use ($client, $credits, $type, $orderId, $description, $metadata) {
            // Re-read inside transaction to get the latest balance with a lock
            $fresh = Client::lockForUpdate()->findOrFail($client->id);

            if ($fresh->credits < $credits) {
                throw new InsufficientCreditsException(
                    "Insufficient credits. Balance: {$fresh->credits}, Required: {$credits}"
                );
            }

            $fresh->decrement('credits', $credits);

            return Transaction::create([
                'user_id'     => $client->user_id,
                'order_id'    => $orderId,
                'type'        => $type,
                'credits'     => -$credits,  // negative = debit
                'description' => $description ?: "Spent {$credits} credits",
                'status'      => 'posted',
                'metadata'    => $metadata ?: null,
            ]);
        });
    }

    /**
     * Refund credits (reverse a spend).
     */
    public function refundCredits(
        Client $client,
        int $credits,
        ?int $orderId = null,
        string $description = ''
    ): Transaction {
        return $this->addCredits(
            $client,
            $credits,
            Transaction::TYPE_REFUND,
            $orderId,
            null,
            $description ?: "Refunded {$credits} credits",
        );
    }
}
