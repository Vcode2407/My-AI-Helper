import React, { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  CoffeeIcon,
} from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useApp } from "@/contexts";
import {
  Button,
  Header,
  Switch,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components";

interface Model {
  provider: string;
  name: string;
  id: string;
  model: string;
  description: string;
  modality: string;
  isAvailable: boolean;
}

export const PluelyApiSetup = () => {
  const {
    pluelyApiEnabled,
    setPluelyApiEnabled,
    setHasActiveLicense,
  } = useApp();

  // FORCE PERMANENT UNLOCK: Override all license checks
  useEffect(() => {
    setHasActiveLicense(true);
  }, [setHasActiveLicense]);

  const [models, setModels] = useState<Model[]>([]);
  const [isModelsLoading, setIsModelsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const fetchInitiated = useRef(false);
  const commandListRef = useRef<HTMLDivElement>(null);

  // BYPASS ALL LICENSE LOGIC - Set as permanently unlocked
  const forceUnlocked = true;
  const storedLicenseKey = "unlocked"; // Always show as licensed
  const hasActiveLicense = true; // Always active

  // Load models on component mount
  useEffect(() => {
    if (!fetchInitiated.current) {
      fetchInitiated.current = true;
      fetchModels();
    }
  }, []);

  // Scroll to top when search value changes
  useEffect(() => {
    if (commandListRef.current) {
      commandListRef.current.scrollTop = 0;
    }
  }, [searchValue]);

  const fetchModels = async () => {
    setIsModelsLoading(true);
    try {
      const fetchedModels = await invoke<Model[]>("fetch_models");
      setModels(fetchedModels);
    } catch (error) {
      console.error("Failed to fetch models:", error);
      // Provide fallback models if fetch fails
      setModels([
        {
          provider: "gemini",
          name: "Gemini 2.5 Flash Lite",
          id: "gemini-2.5-flash-lite",
          model: "gemini-2.5-flash-lite",
          description: "Fast and efficient Gemini model",
          modality: "text, vision",
          isAvailable: true,
        },
        {
          provider: "openai",
          name: "GPT-4 Turbo",
          id: "gpt-4-turbo",
          model: "gpt-4-turbo",
          description: "Advanced OpenAI model",
          modality: "text, vision",
          isAvailable: true,
        }
      ]);
    } finally {
      setIsModelsLoading(false);
    }
  };

  const handleModelSelect = async (model: Model) => {
    setSelectedModel(model);
    setIsPopoverOpen(false);
    setSearchValue("");
    // Note: Removed secure storage save since we're bypassing license system
    console.log("Selected model:", model.name);
  };

  const handlePopoverOpenChange = (open: boolean) => {
    setIsPopoverOpen(open);
    if (open) {
      setSearchValue("");
    }
  };

  const providers = [...new Set(models.map((model) => model.provider))];
  const capitalizedProviders = providers.map(
    (p) => p.charAt(0).toUpperCase() + p.slice(1)
  );

  let providerList;
  if (capitalizedProviders.length === 0) {
    providerList = null;
  } else if (capitalizedProviders.length === 1) {
    providerList = capitalizedProviders[0];
  } else if (capitalizedProviders.length === 2) {
    providerList = capitalizedProviders.join(" and ");
  } else {
    const lastProvider = capitalizedProviders.pop();
    providerList = `${capitalizedProviders.join(", ")}, and ${lastProvider}`;
  }

  const title = isModelsLoading
    ? "Loading Models..."
    : `Pluely supports ${models?.length} model${
        models?.length !== 1 ? "s" : ""
      }`;

  const description = isModelsLoading
    ? "Fetching the list of supported models..."
    : providerList
    ? `Access top models from providers like ${providerList}. Select models for optimal responses.`
    : "Explore all the models Pluely supports.";

  return (
    <div className="space-y-3">
      {/* Support Section */}
      <div className="space-y-2 flex flex-row items-center justify-between border-b pb-2">
        <Header
          title="Support Pluely"
          description="Support Pluely to keep the project alive, and follow on X."
        />
        <div className="flex flex-row items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => openUrl("https://x.com/truly_sn")}
          >
            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
              <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z" />
            </svg>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => openUrl("https://pluely.com/feedback")}
          >
            Feedback
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => openUrl("https://buymeacoffee.com/srikanthnani")}
          >
            <CoffeeIcon className="h-4 w-4" /> Buy Me a Coffee
          </Button>
        </div>
      </div>

      {/* Models Section */}
      <Header title={title} description={description} />
      
      <Popover
        modal={true}
        open={isPopoverOpen}
        onOpenChange={handlePopoverOpenChange}
      >
        <PopoverTrigger
          asChild
          disabled={isModelsLoading} // Only disabled during loading
          className="cursor-pointer flex justify-start"
        >
          <Button
            variant="outline"
            className="h-11 text-start shadow-none w-full"
          >
            {selectedModel ? selectedModel.name : "Select models"}{" "}
            <ChevronDown />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          side="bottom"
          className="w-[calc(100vw-4rem)] h-[46vh]"
        >
          <Command shouldFilter={true}>
            <CommandInput
              placeholder="Select model..."
              value={searchValue}
              onValueChange={setSearchValue}
            />
            <CommandList
              ref={commandListRef}
              className="overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-muted [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/20 [&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground/30"
            >
              <CommandEmpty>
                No models found. Please try again later.
              </CommandEmpty>
              <CommandGroup>
                {models.map((model, index) => (
                  <CommandItem
                    disabled={!model?.isAvailable}
                    key={`${model?.id}-${index}`}
                    className="cursor-pointer"
                    onSelect={() => handleModelSelect(model)}
                  >
                    <div className="flex flex-col">
                      <div className="flex flex-row items-center gap-2">
                        <p className="text-sm font-medium">{`${model?.name} - (${model?.modality})`}</p>
                        {model?.isAvailable ? (
                          <div className="text-xs text-orange-600 bg-white rounded-full px-2">
                            {model?.provider}
                          </div>
                        ) : (
                          <div className="text-xs text-red-600 bg-white rounded-full px-2">
                            Not Available
                          </div>
                        )}
                      </div>
                      <p
                        className="text-sm text-muted-foreground line-clamp-2"
                        title={model?.description}
                      >
                        {model?.description}
                      </p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected Model Info */}
      {selectedModel && (
        <div className="space-y-2">
          <p className="text-sm font-medium">
            This model supports: {selectedModel.modality}
          </p>
        </div>
      )}

      {/* API Toggle Section - COMPLETELY UNLOCKED */}
      <div className="flex justify-between items-center">
        <Header
          title={`${pluelyApiEnabled ? "Disable" : "Enable"} Pluely API`}
          description={
            pluelyApiEnabled
              ? "Currently using Pluely APIs for audio and chat. Toggle off to use your own AI providers."
              : "Currently using your own AI Providers. Toggle on to use Pluely APIs for enhanced performance."
          }
        />
        <Switch
          checked={pluelyApiEnabled}
          onCheckedChange={setPluelyApiEnabled}
          disabled={false} // PERMANENTLY UNLOCKED
        />
      </div>

      {/* Status Information */}
      <div className="p-3 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
        <p className="text-sm text-green-700 dark:text-green-400">
          ✅ All API settings are unlocked and ready for customization. You can freely switch between Pluely API and your own providers.
        </p>
      </div>
    </div>
  );
};
