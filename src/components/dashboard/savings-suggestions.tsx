"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import {
  personalizedSavingsSuggestions,
  type PersonalizedSavingsSuggestionsInput,
} from "@/ai/flows/personalized-savings-suggestions"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Button, type ButtonProps } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Bot, Loader2 } from "lucide-react"

const formSchema = z.object({
  income: z.coerce.number().min(1, "Income is required."),
  spendingHabits: z.string().min(10, "Please describe your spending habits."),
  yearsUntilRetirement: z.coerce.number().min(0, "Years to retirement is required."),
})

export default function SavingsSuggestions({ children }: { children: React.ReactElement<ButtonProps> }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string | null>(null)
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      income: 100000,
      spendingHabits: "I spend about $1500/month on housing, $500 on food, $300 on transportation, and $400 on entertainment.",
      yearsUntilRetirement: 20,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true)
    setSuggestions(null)
    try {
      const result = await personalizedSavingsSuggestions(values as PersonalizedSavingsSuggestionsInput)
      setSuggestions(result.suggestions)
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "Failed to get savings suggestions. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2"><Bot /> AI Savings Advisor</SheetTitle>
          <SheetDescription>
            Get personalized savings suggestions based on your financial situation.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                control={form.control}
                name="income"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Annual Income</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g. 100000" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="spendingHabits"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Spending Habits</FormLabel>
                    <FormControl>
                        <Textarea placeholder="Describe your monthly expenses..." {...field} className="h-32" />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="yearsUntilRetirement"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Years Until Retirement</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="e.g. 20" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <SheetFooter className="pt-4">
                  <Button type="submit" disabled={loading} className="w-full">
                      {loading ? <Loader2 className="animate-spin" /> : "Generate Suggestions"}
                  </Button>
                </SheetFooter>
            </form>
            </Form>
        </div>
        
        {suggestions && (
          <div className="mt-4 space-y-4 rounded-lg border bg-secondary/50 p-4">
              <h3 className="font-semibold">Your Personalized Suggestions:</h3>
              <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">{suggestions}</div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
