import { Button, Typography } from 'antd'

const { Title } = Typography

export default function Home() {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="text-center">
                <Title>Laravel + Inertia + React</Title>
                <p className="text-gray-500 mb-4">Tailwind + Ant Design ready!</p>
                <Button type="primary" size="large">Get Started</Button>
            </div>
        </div>
    )
}
