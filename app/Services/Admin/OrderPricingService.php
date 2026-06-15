<?php

namespace App\Services\Admin;

use App\Models\Order;
use App\Models\Service;

class OrderPricingService
{
    public function calculateForService(Service $service, array $selectedOptionIds = []): int
    {
        $service->load('steps.options');

        $credits = (int) round((float) $service->base_credit_cost);

        foreach ($service->steps as $step) {
            if (! $step->is_required) {
                continue;
            }

            $selectedOptionId = $this->selectedOptionId($selectedOptionIds, $step->id);
            $option = $selectedOptionId
                ? $step->options->firstWhere('id', (int) $selectedOptionId)
                : null;

            $option ??= $step->options->firstWhere('is_default', true) ?? $step->options->first();

            if ($option) {
                $credits += (int) round((float) $option->credit_cost);
            }
        }

        return max(0, $credits);
    }

    public function recalculate(Order $order, array $selectedOptionIds = []): int
    {
        $credits = $this->calculateForService($order->service, $selectedOptionIds);

        $order->credits_used = $credits;
        $order->save();

        return $credits;
    }

    private function selectedOptionId(array $selectedOptionIds, int $stepId): ?int
    {
        if (isset($selectedOptionIds[$stepId])) {
            return (int) $selectedOptionIds[$stepId];
        }

        if (isset($selectedOptionIds[(string) $stepId])) {
            return (int) $selectedOptionIds[(string) $stepId];
        }

        return null;
    }
}
