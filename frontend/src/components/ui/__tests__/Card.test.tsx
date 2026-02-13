import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardBody,
  CardFooter,
} from '../Card';

describe('Card Component', () => {
  it('renders card with children', () => {
    render(
      <Card>
        <div>Card content</div>
      </Card>
    );
    const card = screen.getByText('Card content').parentElement;
    expect(card).toHaveClass('sc-card');
  });

  it('applies default variant', () => {
    render(
      <Card>
        <div>Default card</div>
      </Card>
    );
    const card = screen.getByText('Default card').parentElement;
    expect(card).not.toHaveClass('sc-card-compact');
  });

  it('applies compact variant', () => {
    render(
      <Card variant="compact">
        <div>Compact card</div>
      </Card>
    );
    const card = screen.getByText('Compact card').parentElement;
    expect(card).toHaveClass('sc-card-compact');
  });

  it('renders CardHeader', () => {
    render(
      <Card>
        <CardHeader>Header content</CardHeader>
      </Card>
    );
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('renders CardTitle', () => {
    render(
      <Card>
        <CardTitle>Card Title</CardTitle>
      </Card>
    );
    const title = screen.getByText('Card Title');
    expect(title).toHaveClass('sc-card-title');
    expect(title.tagName).toBe('H2');
  });

  it('renders CardDescription', () => {
    render(
      <Card>
        <CardDescription>Card description text</CardDescription>
      </Card>
    );
    const description = screen.getByText('Card description text');
    expect(description).toHaveClass('sc-card-text');
    expect(description.tagName).toBe('P');
  });

  it('renders CardBody', () => {
    render(
      <Card>
        <CardBody>Body content</CardBody>
      </Card>
    );
    const body = screen.getByText('Body content');
    expect(body).toHaveClass('sc-card-body');
  });

  it('renders CardFooter', () => {
    render(
      <Card>
        <CardFooter>Footer content</CardFooter>
      </Card>
    );
    const footer = screen.getByText('Footer content');
    expect(footer).toHaveClass('sc-card-footer');
  });

  it('renders complete card structure', () => {
    render(
      <Card>
        <CardHeader>Header</CardHeader>
        <CardTitle>Title</CardTitle>
        <CardDescription>Description</CardDescription>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('applies custom className to Card', () => {
    render(
      <Card className="custom-card">
        <div>Styled card</div>
      </Card>
    );
    const card = screen.getByText('Styled card').parentElement;
    expect(card).toHaveClass('custom-card');
  });

  it('applies custom className to CardBody', () => {
    render(
      <Card>
        <CardBody className="custom-body">Custom body</CardBody>
      </Card>
    );
    const body = screen.getByText('Custom body');
    expect(body).toHaveClass('custom-body');
  });
});
