"use client"

import { useAtom } from "jotai"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { selectedModelAtom } from "@/lib/atoms"

export function ModelSelector() {
  const [selectedModel, setSelectedModel] = useAtom(selectedModelAtom)

  return (
    <RadioGroup value={selectedModel} onValueChange={setSelectedModel} className="space-y-3">
      <div className="flex items-center space-x-2">
        <RadioGroupItem value="meta-llama/Meta-Llama-3.1-8B-Instruct" id="model-8b" />
        <Label htmlFor="model-8b" className="flex flex-col">
          <span>Llama 3.1 8B</span>
          <span className="text-xs text-muted-foreground">Fastest responses, good for simple tasks</span>
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <RadioGroupItem value="meta-llama/Meta-Llama-3.1-70B-Instruct" id="model-70b" />
        <Label htmlFor="model-70b" className="flex flex-col">
          <span>Llama 3.1 70B</span>
          <span className="text-xs text-muted-foreground">Balance of speed and capability</span>
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <RadioGroupItem value="meta-llama/Meta-Llama-3.1-405B-Instruct" id="model-405b" />
        <Label htmlFor="model-405b" className="flex flex-col">
          <span>Llama 3.1 405B</span>
          <span className="text-xs text-muted-foreground">Most capable, best for complex tasks</span>
        </Label>
      </div>
    </RadioGroup>
  )
}
