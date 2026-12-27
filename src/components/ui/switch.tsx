import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { Check, X } from "lucide-react"

import { cn } from "@/lib/utils"

interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root> {
  /** For a choice between two equal options (e.g. language): no red and green, no tick and cross. */
  neutral?: boolean
}

/** On: green, tick, knob on the right. Off: red, cross, knob on the left. So the state is readable without telling red from green. */
const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitives.Root>, SwitchProps>(
  ({ className, neutral = false, ...props }, ref) => (
    <SwitchPrimitives.Root
      className={cn(
        "group peer relative inline-flex h-[28px] w-[50px] shrink-0 cursor-pointer items-center rounded-full border-2 border-foreground transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
        neutral ? "bg-secondary" : "data-[state=checked]:bg-[var(--schalter-an)] data-[state=unchecked]:bg-[var(--schalter-aus)]",
        className
      )}
      {...props}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          "pointer-events-none grid h-[20px] w-[20px] place-items-center rounded-full text-white transition-transform duration-150 ease-out motion-reduce:transition-none data-[state=checked]:translate-x-[24px] data-[state=unchecked]:translate-x-[2px]",
          neutral ? "bg-foreground" : "bg-[#132940]"
        )}
      >
        {!neutral && (
          <>
            <Check aria-hidden className="hidden h-[14px] w-[14px] group-data-[state=checked]:block" strokeWidth={3.5} />
            <X aria-hidden className="hidden h-[14px] w-[14px] group-data-[state=unchecked]:block" strokeWidth={3.5} />
          </>
        )}
      </SwitchPrimitives.Thumb>
    </SwitchPrimitives.Root>
  )
)
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
