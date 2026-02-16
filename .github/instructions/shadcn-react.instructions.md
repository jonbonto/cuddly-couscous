---
applyTo: "**/*.{ts,tsx}"
---

# Shadcn React Development Guidelines

Modern **shadcn/ui** is built on **Radix UI primitives + Tailwind CSS**.  
These guidelines enforce consistency, accessibility, scalability, and clean architecture.

---

# Core Principles

1. Composition over configuration  
2. Class-based styling (Tailwind only)  
3. No inline styling unless absolutely necessary  
4. Never modify generated `/components/ui` internals directly  
5. Extend via `className` or wrapper components  
6. Keep UI dumb, move logic to hooks/services  
7. Respect design tokens (no hardcoded colors)

---

# Critical: No Inline Styling

❌ Avoid:

```tsx
<Button style={{ marginTop: 12 }} />
<div style={{ background: "red" }} />
```

✅ Use Tailwind utilities:

```tsx
<Button className="mt-3" />
<div className="bg-destructive" />
```

---

# Component Extension Pattern

Never edit files inside `/components/ui` manually.

❌ WRONG:  
Editing internal Button styles directly.

✅ CORRECT:

```tsx
<Button className="w-full mt-4" />
```

If behavior must change → wrap it:

```tsx
import { Button, type ButtonProps } from "@/components/ui/button"

export function PrimaryButton(props: ButtonProps) {
  return (
    <Button
      className="bg-primary hover:bg-primary/90"
      {...props}
    />
  )
}
```

---

# Button Component

```tsx
<Button>Default</Button>

<Button variant="default" />
<Button variant="secondary" />
<Button variant="destructive" />
<Button variant="outline" />
<Button variant="ghost" />
<Button variant="link" />

<Button size="sm" />
<Button size="default" />
<Button size="lg" />
<Button size="icon" />

<Button disabled />
```

With icon:

```tsx
import { Loader2 } from "lucide-react"

<Button disabled>
  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
  Saving...
</Button>
```

Rules:
- Always disable during loading  
- Use size="icon" for icon-only buttons  
- Icon-only buttons must have aria-label  

---

# Dialog Pattern

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>

  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>
        Description here
      </DialogDescription>
    </DialogHeader>

    <div className="py-4">
      Content here
    </div>

    <DialogFooter>
      <Button variant="secondary">Cancel</Button>
      <Button>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

Rules:
- Always use `asChild`  
- Keep layout inside `DialogContent`  
- Avoid nested dialogs  
- Avoid complex business logic inside dialog  

---

# Form Pattern (React Hook Form + Zod Recommended)

```tsx
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input placeholder="Enter email" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />

    <Button type="submit">Submit</Button>
  </form>
</Form>
```

Rules:
- Always use `FormMessage`  
- Do not manually render error text  
- Keep validation in schema (zod)  
- Keep submit logic outside UI component  

---

# Card Layout Pattern

```tsx
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>

  <CardContent>
    Content
  </CardContent>

  <CardFooter>
    <Button>Action</Button>
  </CardFooter>
</Card>
```

---

# Alert Component

```tsx
<Alert>
  <AlertTitle>Warning</AlertTitle>
  <AlertDescription>
    This action cannot be undone.
  </AlertDescription>
</Alert>
```

Variants:
- default  
- destructive  

---

# Toast Pattern

```tsx
const { toast } = useToast()

toast({
  title: "Success",
  description: "Your changes have been saved.",
})
```

Rules:
- No browser alert()  
- Keep messages short  
- Avoid stacking excessive toasts  

---

# Dropdown Menu

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="outline">Open</Button>
  </DropdownMenuTrigger>

  <DropdownMenuContent>
    <DropdownMenuItem>Profile</DropdownMenuItem>
    <DropdownMenuItem>Settings</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem className="text-destructive">
      Logout
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

# Layout Guidelines

Container:

```tsx
<div className="container mx-auto px-4 py-6">
```

Flex:

```tsx
<div className="flex items-center justify-between gap-4">
```

Grid:

```tsx
<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
```

Spacing Rules:
- Use `gap-*` instead of margins between siblings  
- Prefer `space-y-*` for vertical stacking  
- Avoid arbitrary values unless necessary  

---

# Accessibility Rules

- Icon-only buttons → must include `aria-label`  
- Dialogs must include `DialogTitle`  
- Use semantic HTML  
- Never remove focus styles  
- Ensure sufficient contrast  

---

# Architecture Rules

- No business logic inside UI components  
- Use custom hooks for stateful logic  
- Use services for API calls  
- Use server actions where appropriate  
- Keep components small and composable  

---

# The Golden Rule

If you need to override too much styling,  
you are probably using the wrong component.

Compose. Don’t hack.