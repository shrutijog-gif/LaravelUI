import React from 'react';
import { SquarePen, Trash2 } from 'lucide-react';

interface ActionButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

const sizeClasses = {
  sm: { btn: 'p-1', icon: 'w-3.5 h-3.5' },
  md: { btn: 'p-1.5', icon: 'w-4 h-4' },
};

/**
 * Standard Edit icon button used uniformly across all tables & cards.
 * Neutral slate icon with subtle blue hover highlight.
 */
export const EditActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  title = 'Edit',
  disabled = false,
  size = 'md',
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    className={`${sizeClasses[size].btn} rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
  >
    <SquarePen className={sizeClasses[size].icon} />
  </button>
);

/**
 * Standard Delete icon button used uniformly across all tables & cards.
 * Neutral slate icon with subtle red hover highlight.
 */
export const DeleteActionButton: React.FC<ActionButtonProps> = ({
  onClick,
  title = 'Delete',
  disabled = false,
  size = 'md',
  className = '',
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    className={`${sizeClasses[size].btn} rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
  >
    <Trash2 className={sizeClasses[size].icon} />
  </button>
);

interface RowActionButtonsProps {
  onEdit?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onDelete?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  editTitle?: string;
  deleteTitle?: string;
  size?: 'sm' | 'md';
  middleSlot?: React.ReactNode;
  className?: string;
}

/**
 * Standard paired Edit + Delete icon actions for tables and list cards.
 */
export const RowActionButtons: React.FC<RowActionButtonsProps> = ({
  onEdit,
  onDelete,
  editTitle = 'Edit',
  deleteTitle = 'Delete',
  size = 'md',
  middleSlot,
  className = '',
}) => (
  <div className={`inline-flex items-center gap-1 ${className}`}>
    {onEdit && <EditActionButton onClick={onEdit} title={editTitle} size={size} />}
    {middleSlot}
    {onDelete && <DeleteActionButton onClick={onDelete} title={deleteTitle} size={size} />}
  </div>
);
