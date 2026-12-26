import type { ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { HolderOutlined } from "@ant-design/icons";

type Item = { id: string };
type Props<T extends Item> = {
  items: T[];
  // What to call an item for a screen reader, such as "experience 2".
  nameOf: (item: T, index: number) => string;
  className?: string;
  onMove: (items: T[]) => void;
  children: (item: T, index: number) => ReactNode;
};

// A list that can be put in another order by dragging the handle, or from the keyboard:
// Space on the handle to pick up, the arrow keys to move, Space to drop.
export default function SortableList<T extends Item>({
  items,
  nameOf,
  className,
  onMove,
  children,
}: Props<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const drop = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const indexOf = (id: unknown) => items.findIndex((item) => item.id === id);
    onMove(arrayMove(items, indexOf(active.id), indexOf(over.id)));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        {items.map((item, index) => (
          <Row key={item.id} id={item.id} name={nameOf(item, index)} className={className}>
            {children(item, index)}
          </Row>
        ))}
      </SortableContext>
    </DndContext>
  );
}

type RowProps = { id: string; name: string; className?: string; children: ReactNode };

function Row({ id, name, className = "", children }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`${className}${isDragging ? " dragging" : ""}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        className="drag-handle"
        {...attributes}
        {...listeners}
        aria-label={`Move ${name}`}
      >
        <HolderOutlined />
      </button>
      {children}
    </div>
  );
}
