import { ArrowUpRight } from "lucide-react"

export default function Page() {
  return (
    <div className="h-screen w-full flex items-center justify-center ">
      <div className="bg-accent/20 border-[0.5px] aspect-video w-full flex flex-col max-w-lg p-0 shadow-2xl rounded-lg">
        <div className="p-4">
          <h1 className="font-medium mb-2">Welcome to the GP Starter Kit</h1>
          <p className="text-sm">
            This starter kit includes the application shell alongside various
            skills which Claude Code can pick up on. Tell Claude what you want
            to build.
          </p>
        </div>
        <div className="mx-4 text-xs p-2 bg-accent rounded-sm font-mono">
          I&apos;m building an app with VUI that allows the user to...
        </div>
        <a
          href="https://docs.vui.run"
          target="_blank"
          className="flex justify-between text-sm items-center border-t-[0.5px] mt-auto py-2 px-4"
        >
          Docs
          <ArrowUpRight className="stroke-1 stroke-muted-foreground size-4" />
        </a>
      </div>
    </div>
  )
}
