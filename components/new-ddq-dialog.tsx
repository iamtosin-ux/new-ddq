"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@/components/vui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/vui/dialog"
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/vui/form"
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/vui/command"
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/vui/popover"
import { Calendar } from "@/components/vui/calendar"
import { cn } from "@/lib/utils"
import { cases } from "@/lib/cases-data"
import { createDdqCase } from "@/lib/ddq"
import {
	CalendarIcon,
	CheckIcon,
	ChevronsUpDownIcon,
	FileTextIcon,
	PlusIcon,
	UploadIcon,
	XIcon,
} from "lucide-react"

const fundOptions = Array.from(new Set(cases.map((c) => c.fund)))

const lpOptions = Array.from(
	new Set([
		...cases.map((c) => c.lp),
		"APG Asset Management",
		"AustralianSuper",
		"Mubadala Investment Company",
		"NYS Common Retirement Fund",
		"Temasek Holdings",
		"Wellcome Trust",
	]),
).sort()

const schema = z
	.object({
		fund: z.string().min(1, "Select a fund"),
		receivedDate: z.date({ error: "Select the received date" }),
		deadline: z.date({ error: "Select a deadline" }),
		file: z.instanceof(File, { error: "Upload the DDQ document" }),
		lp: z.string().min(1, "Select an LP"),
	})
	.refine((v) => v.deadline >= v.receivedDate, {
		path: ["deadline"],
		error: "Deadline can't be before the received date",
	})

export type NewDdqValues = z.infer<typeof schema>

function formatDay(date: Date) {
	return date.toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short",
		year: "numeric",
	})
}

function ComboboxField({
	value,
	onChange,
	options,
	placeholder,
	searchPlaceholder,
	emptyText,
}: {
	value: string
	onChange: (value: string) => void
	options: string[]
	placeholder: string
	searchPlaceholder: string
	emptyText: string
}) {
	const [open, setOpen] = useState(false)
	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<FormControl>
					<Button
						size={"sm"}
						type="button"
						variant="outline"
						role="combobox"
						aria-expanded={open}
						className="w-full justify-between font-normal"
					>
						{value || (
							<span className="text-muted-foreground">{placeholder}</span>
						)}
						<ChevronsUpDownIcon className="size-3.5 opacity-50" />
					</Button>
				</FormControl>
			</PopoverTrigger>
			<PopoverContent
				className="w-(--radix-popover-trigger-width) p-0"
				align="start"
			>
				<Command>
					<CommandInput placeholder={searchPlaceholder} />
					<CommandList>
						<CommandEmpty>{emptyText}</CommandEmpty>
						<CommandGroup>
							{options.map((option) => (
								<CommandItem
									key={option}
									value={option}
									onSelect={() => {
										onChange(option)
										setOpen(false)
									}}
								>
									<CheckIcon
										className={cn(
											"size-4",
											option === value ? "opacity-100" : "opacity-0",
										)}
									/>
									{option}
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	)
}

function DatePickerField({
	value,
	onChange,
	placeholder,
	fromDate,
}: {
	value: Date | undefined
	onChange: (value: Date | undefined) => void
	placeholder: string
	fromDate?: Date
}) {
	const [open, setOpen] = useState(false)
	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<FormControl>
					<Button
						type="button"
						variant="outline"
						className="w-full justify-between font-normal"
						size={"sm"}
					>
						{value ? (
							formatDay(value)
						) : (
							<span className="text-muted-foreground">{placeholder}</span>
						)}
						<CalendarIcon className="size-3.5 opacity-50" />
					</Button>
				</FormControl>
			</PopoverTrigger>
			<PopoverContent className="w-auto p-0" align="start">
				<Calendar
					mode="single"
					selected={value}
					defaultMonth={value}
					disabled={fromDate ? { before: fromDate } : undefined}
					onSelect={(date) => {
						onChange(date)
						setOpen(false)
					}}
				/>
			</PopoverContent>
		</Popover>
	)
}

function formatFileSize(bytes: number) {
	if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileDropField({
	value,
	onChange,
}: {
	value: File | undefined
	onChange: (value: File | undefined) => void
}) {
	const inputRef = useRef<HTMLInputElement>(null)
	const [dragging, setDragging] = useState(false)

	if (value) {
		return (
			<div className="flex items-center gap-2.5 rounded-md border px-3 py-2.5">
				<FileTextIcon className="size-4 shrink-0 text-muted-foreground" />
				<div className="min-w-0 flex-1">
					<p className="truncate text-sm font-medium">{value.name}</p>
					<p className="text-xs text-muted-foreground">
						{formatFileSize(value.size)}
					</p>
				</div>
				<Button
					type="button"
					variant="ghost"
					size="icon-sm"
					aria-label="Remove file"
					onClick={() => onChange(undefined)}
				>
					<XIcon />
				</Button>
			</div>
		)
	}

	return (
		<>
			<button
				type="button"
				onClick={() => inputRef.current?.click()}
				onDragOver={(e) => {
					e.preventDefault()
					setDragging(true)
				}}
				onDragLeave={() => setDragging(false)}
				onDrop={(e) => {
					e.preventDefault()
					setDragging(false)
					onChange(e.dataTransfer.files[0])
				}}
				className={cn(
					"flex w-full flex-col items-center gap-1 rounded-md border border-dashed px-4 py-6 text-center transition-colors",
					dragging ? "border-primary bg-primary/5" : "hover:bg-muted/50",
				)}
			>
				<UploadIcon className="size-4 text-muted-foreground" />
				<span className="text-sm">Drop the DDQ here, or click to browse</span>
				<span className="text-xs text-muted-foreground">
					PDF, Word or Excel
				</span>
			</button>
			<input
				ref={inputRef}
				type="file"
				accept=".pdf,.doc,.docx,.xls,.xlsx"
				className="sr-only"
				onChange={(e) => onChange(e.target.files?.[0])}
			/>
		</>
	)
}

function toIsoDay(date: Date) {
	const y = date.getFullYear()
	const m = `${date.getMonth() + 1}`.padStart(2, "0")
	const d = `${date.getDate()}`.padStart(2, "0")
	return `${y}-${m}-${d}`
}

export function NewDdqDialog() {
	const [open, setOpen] = useState(false)
	const router = useRouter()
	const form = useForm<NewDdqValues>({
		resolver: zodResolver(schema),
		defaultValues: { fund: "", lp: "" },
	})
	const receivedDate = useWatch({ control: form.control, name: "receivedDate" })

	const createCase = useMutation({
		mutationFn: createDdqCase,
		onSuccess: (created, variables) => {
			toast.success("Case created", {
				description: `${variables.get("lp")} — ${variables.get("fund")}`,
			})
			handleOpenChange(false)
			router.push(`/cases/${created.id}`)
		},
	})

	function handleOpenChange(next: boolean) {
		setOpen(next)
		if (!next) form.reset()
	}

	function onSubmit(values: NewDdqValues) {
		const body = new FormData()
		body.set("title", values.file.name.replace(/\.[^.]+$/, ""))
		body.set("fund", values.fund)
		body.set("lp", values.lp)
		body.set("receivedDate", toIsoDay(values.receivedDate))
		body.set("deadline", toIsoDay(values.deadline))
		body.set("file", values.file)
		createCase.mutate(body)
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				<Button size={"sm"}>
					<PlusIcon />
					New DDQ
				</Button>
			</DialogTrigger>
			<DialogContent
				showCloseButton={false}
				className="sm:max-w-lg outline-4 outline-accent border"
			>
				<DialogHeader className="mb-4 sr-only">
					<DialogTitle>New DDQ</DialogTitle>
					<DialogDescription className="sr-only">
						Upload a questionnaire and link it to a fund and LP to open a case.
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 ">
						<div className="grid grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="receivedDate"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Received date</FormLabel>
										<DatePickerField
											value={field.value}
											onChange={field.onChange}
											placeholder="Pick a date"
										/>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="deadline"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Deadline</FormLabel>
										<DatePickerField
											value={field.value}
											onChange={field.onChange}
											placeholder="Pick a date"
											fromDate={receivedDate}
										/>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
						<FormField
							control={form.control}
							name="fund"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Fund</FormLabel>
									<ComboboxField
										value={field.value}
										onChange={field.onChange}
										options={fundOptions}
										placeholder="Select a fund"
										searchPlaceholder="Search funds..."
										emptyText="No funds found."
									/>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="lp"
							render={({ field }) => (
								<FormItem>
									<FormLabel>LP</FormLabel>
									<ComboboxField
										value={field.value}
										onChange={field.onChange}
										options={lpOptions}
										placeholder="Select an LP"
										searchPlaceholder="Search LPs..."
										emptyText="No LPs found."
									/>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="file"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Upload DDQ</FormLabel>
									<FormControl>
										<FileDropField
											value={field.value}
											onChange={field.onChange}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter className="">
							<Button
								type="button"
								variant="outline"
								size={"sm"}
								onClick={() => handleOpenChange(false)}
							>
								Cancel
							</Button>
							<Button size={"sm"} type="submit" disabled={createCase.isPending}>
								{createCase.isPending ? "Creating..." : "Create case"}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	)
}
