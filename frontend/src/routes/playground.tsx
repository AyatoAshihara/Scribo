import { Button } from '../components/ui/Button';
import { Card, CardBody, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Spinner } from '../components/ui/Spinner';

export default function PlaygroundPage() {
  return (
    <div className="min-h-dvh bg-bg p-8">
      <h1 className="text-4xl font-bold text-accent mb-8">Design System Playground</h1>
      
      {/* Buttons Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="lg">Large</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </section>

      {/* Cards Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardBody>
              <CardTitle>Card Title</CardTitle>
              <CardDescription>This is a card description with some sample text.</CardDescription>
              <Button variant="primary" className="mt-4">Action</Button>
            </CardBody>
          </Card>
          
          <Card>
            <CardBody>
              <CardTitle>Another Card</CardTitle>
              <CardDescription>Cards can contain any content you want.</CardDescription>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <CardTitle>Third Card</CardTitle>
              <CardDescription>All cards have consistent styling.</CardDescription>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* Badges Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Badges</h2>
        <div className="flex flex-wrap gap-4">
          <Badge variant="success">Success</Badge>
          <Badge variant="error">Error</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="accent">Accent</Badge>
        </div>
      </section>

      {/* Status Badges Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Status Badges</h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <StatusBadge type="design" completed={true} />
            <StatusBadge type="design" completed={false} />
          </div>
          <div className="flex flex-wrap gap-4">
            <StatusBadge type="answer" completed={true} />
            <StatusBadge type="answer" completed={false} />
          </div>
          <div className="flex flex-wrap gap-4">
            <StatusBadge type="result" completed={true} />
            <StatusBadge type="result" completed={false} />
          </div>
        </div>
      </section>

      {/* Spinners Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Spinners</h2>
        <div className="flex flex-wrap gap-8 items-center">
          <div className="flex flex-col items-center gap-2">
            <Spinner size="sm" />
            <span className="text-text-secondary text-sm">Small</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Spinner size="md" />
            <span className="text-text-secondary text-sm">Medium</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Spinner size="lg" />
            <span className="text-text-secondary text-sm">Large</span>
          </div>
        </div>
      </section>

      {/* Color Palette Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-semibold text-text-emphasis mb-4">Color Palette</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-2">
            <div className="h-20 rounded-lg bg-accent"></div>
            <span className="text-text-secondary text-sm">Accent (#10B981)</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-20 rounded-lg" style={{backgroundColor: '#059669'}}></div>
            <span className="text-text-secondary text-sm">Accent Hover (#059669)</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-20 rounded-lg bg-surface-1 border border-border"></div>
            <span className="text-text-secondary text-sm">Surface 1 (#0A0A0A)</span>
          </div>
          <div className="flex flex-col gap-2">
            <div className="h-20 rounded-lg bg-surface-2 border border-border"></div>
            <span className="text-text-secondary text-sm">Surface 2 (#111111)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
