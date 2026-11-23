import { useIslandContext } from '../components/dynamic-island/IslandController';

export const useDynamicIsland = () => {
  const context = useIslandContext();
  return {
    mode: context.mode,
    setMode: context.setMode,
    isExpanded: context.isExpanded,
    toggleExpanded: () => context.setIsExpanded((prev) => !prev),
    springConfig: context.springConfig,
    setSpringConfig: context.setSpringConfig,
    soundEnabled: context.soundEnabled,
    setSoundEnabled: context.setSoundEnabled,
    
    // Quick triggers
    playMusic: (trackTitle?: string) => {
      if (trackTitle) {
        context.setMusic((prev) => ({ ...prev, title: trackTitle, isPlaying: true }));
      } else {
        context.setMusic((prev) => ({ ...prev, isPlaying: true }));
      }
      context.setMode('music');
    },
    
    startIncomingCall: (callerName?: string) => {
      context.setCall((prev) => ({
        ...prev,
        callerName: callerName || 'Alex Rivera',
        status: 'incoming',
        durationSeconds: 0,
      }));
      context.setMode('call');
    },

    startTimer: (seconds: number = 180, label: string = 'Tea Timer') => {
      context.setTimer({
        initialSeconds: seconds,
        remainingSeconds: seconds,
        isRunning: true,
        label,
      });
      context.setMode('timer');
    },

    plugCharger: (level: number = 88) => {
      context.triggerCharging(level);
    },

    sendAirDrop: (fileName?: string) => {
      context.triggerAirDrop(fileName);
    },

    showNotification: (title: string, message: string, iconType?: any, accentColor?: string) => {
      context.triggerNotification({ title, message, iconType, accentColor });
    },
  };
};
