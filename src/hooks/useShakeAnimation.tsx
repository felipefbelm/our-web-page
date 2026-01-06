import { useAnimation } from "framer-motion";
import { useEffect } from "react";

export const useShakeAnimation = (trigger: boolean) => {
  const controls = useAnimation();

  useEffect(() => {
    if (trigger) {
      controls.start({
        x: [0, -10, 10, -10, 10, 0],
        transition: { duration: 0.4 },
      });
    }
  }, [trigger, controls]);

  return controls;
};
