import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { ReactNode, useState } from "react";
import { Trash2, Edit } from "lucide-react";

interface SwipeableItemProps {
  children: ReactNode;
  onDelete?: () => void;
  onEdit?: () => void;
  deleteThreshold?: number;
}

export const SwipeableItem = ({ 
  children, 
  onDelete,
  onEdit,
  deleteThreshold = 80 
}: SwipeableItemProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-deleteThreshold, 0], [1, 0]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    setIsDragging(false);
    
    if (info.offset.x < -deleteThreshold && onDelete) {
      onDelete();
    } else if (info.offset.x > deleteThreshold && onEdit) {
      onEdit();
    } else {
      x.set(0);
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background actions */}
      {onDelete && (
        <motion.div
          style={{ opacity }}
          className="absolute right-0 top-0 bottom-0 flex items-center justify-end bg-destructive pr-4"
        >
          <Trash2 className="h-5 w-5 text-destructive-foreground" />
        </motion.div>
      )}
      
      {onEdit && (
        <motion.div
          style={{ opacity: useTransform(x, [0, deleteThreshold], [0, 1]) }}
          className="absolute left-0 top-0 bottom-0 flex items-center justify-start bg-primary pl-4"
        >
          <Edit className="h-5 w-5 text-primary-foreground" />
        </motion.div>
      )}

      {/* Content */}
      <motion.div
        drag="x"
        dragConstraints={{ left: onDelete ? -deleteThreshold * 2 : 0, right: onEdit ? deleteThreshold * 2 : 0 }}
        dragElastic={0.2}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className={isDragging ? "cursor-grabbing" : "cursor-grab"}
      >
        {children}
      </motion.div>
    </div>
  );
};
