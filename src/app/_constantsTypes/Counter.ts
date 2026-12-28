export interface CounterProps {
  value: number;
  suffix?: string;
  decimals?: number; // Added for flexibility (e.g., 1.5M Weren Coins)
}