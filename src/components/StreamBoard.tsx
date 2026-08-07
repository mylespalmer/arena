import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement } from '@dnd-kit/modifiers';
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { useStreams } from '../state/StreamContext';
import { StreamColumnView } from './StreamColumn';
import { EmptyHero } from './EmptyHero';
import './StreamBoard.css';

export function StreamBoard() {
  const { state, reorderColumns } = useStreams();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  if (state.hydrated && state.columns.length === 0 && !state.loading) {
    return <EmptyHero />;
  }

  if (!state.hydrated && state.columns.length === 0) {
    return null;
  }

  const slugs = state.columns.map((c) => c.slug);

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = slugs.indexOf(String(active.id));
    const newIndex = slugs.indexOf(String(over.id));
    if (oldIndex < 0 || newIndex < 0) return;
    reorderColumns(arrayMove(slugs, oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToParentElement]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={slugs} strategy={horizontalListSortingStrategy}>
        <div className="stream-board" id="streamContainer">
          {state.columns.map((column) => (
            <StreamColumnView key={column.slug} column={column} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
