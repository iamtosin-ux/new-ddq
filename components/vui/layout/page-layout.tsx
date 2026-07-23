"use client"

import { cn } from "@/lib/utils"
import { Slot } from "@radix-ui/react-slot"
import { cva, VariantProps } from "class-variance-authority"
import { Button } from "../button"
import { ArrowLeft } from "lucide-react"

const PageWrapperVariants = cva("space-y-12 w-full mx-auto ", {
	variants: {
		variant: {
			full: "",
			focused: "max-w-5xl px-8",
			slim: "max-w-3xl px-8",
			fluid: "px-8",
		},
	},
	defaultVariants: {
		variant: "focused",
	},
})

export function PageWrapper({
	className,
	variant,
	asChild = false,
	...props
}: React.ComponentProps<"div"> &
	VariantProps<typeof PageWrapperVariants> & {
		asChild?: boolean
	}) {
	const Comp = asChild ? Slot : "div"

	return (
		<Comp
			data-slot="page-wrapper"
			data-variant={variant}
			className={cn(
				PageWrapperVariants({ variant }),
				"py-12 space-y-12 group/page-wrapper relative",
				className,
			)}
			{...props}
		/>
	)
}

export function PageContent({
	className,
	asChild = false,
	...props
}: React.ComponentProps<"main"> & {
	asChild?: boolean
}) {
	const Comp = asChild ? Slot : "main"

	return (
		<Comp
			data-slot="page-content"
			className={cn(
				"space-y-8 group-data-[variant=full]/page-wrapper:border-t group-data-[variant=full]/page-wrapper:p-8",
				className,
			)}
			{...props}
		/>
	)
}

export function PageHeader({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="page-header"
			className={cn(
				"flex items-start gap-3 group-data-[variant=full]/page-wrapper:px-8",
				className,
			)}
			{...props}
		/>
	)
}
export function PageHeaderContent({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="page-header-content"
			className={cn("flex flex-col gap-2", className)}
			{...props}
		/>
	)
}

export function PageHeaderTitle({
	className,
	...props
}: React.ComponentProps<"h1">) {
	return (
		<h1
			data-slot="page-header-title"
			className={cn("text-xl font-semibold leading-9", className)}
			{...props}
		/>
	)
}
export function PageHeaderDescription({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="page-header-description"
			className={cn("text-sm text-muted-foreground", className)}
			{...props}
		/>
	)
}
export function PageHeaderActions({
	className,
	...props
}: React.ComponentProps<"div">) {
	return (
		<div
			data-slot="page-header-actions"
			className={cn("flex gap-2 items-center ml-auto", className)}
			{...props}
		/>
	)
}
export function PageHeaderBack({
	onClick,
	...props
}: React.ComponentProps<typeof Button>) {
	return (
		<Button
			data-slot="page-header-back"
			size={"icon-sm"}
			className="mr-3 cursor-pointer"
			variant={"outline"}
			onClick={onClick ?? (() => window.history.back())}
			{...props}
		>
			<ArrowLeft />
		</Button>
	)
}
