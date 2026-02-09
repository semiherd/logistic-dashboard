import { render, screen, act } from '@testing-library/react';
import { VehicleColumn } from '../VehicleColumn';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// 1. Mock the IntersectionObserver
const observe = vi.fn();
const disconnect = vi.fn();

// This stores the callback so we can manually trigger it
let intersectionCallback: (entries: any[]) => void;

global.IntersectionObserver = vi.fn((callback) => {
  intersectionCallback = callback;
  return { observe, disconnect, unobserve: vi.fn() };
}) as any;

// Mock the dnd-kit hook to avoid context errors
vi.mock('@dnd-kit/core', () => ({
  useDroppable: () => ({ setNodeRef: vi.fn(), isOver: false }),
  useDraggable: () => ({ attributes: {}, listeners: {}, setNodeRef: vi.fn(), transform: null })
}));

describe('VehicleColumn Lazy Loading', () => {
  const mockRoute = ['order-101'];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders placeholders initially and loads content after intersection', async () => {
    render(<VehicleColumn vehicleId="v_001" route={mockRoute} />);

    // 2. Check that DraggableOrder is NOT in the document initially
    // We look for the data-testid or the text 'Order: order-101'
    expect(screen.queryByText(/order-101/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('placeholder')).toBeInTheDocument();

    // 3. Simulate the intersection event
    act(() => {
      intersectionCallback([{ isIntersecting: true }]);
    });

    // 4. Check that DraggableOrder is now rendered
    expect(screen.getByText(/order-101/i)).toBeInTheDocument();
    expect(screen.queryByTestId('placeholder')).not.toBeInTheDocument();
  });

  it('triggers cleanup on unmount', () => {
    const { unmount } = render(<VehicleColumn vehicleId="v_001" route={mockRoute} />);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});