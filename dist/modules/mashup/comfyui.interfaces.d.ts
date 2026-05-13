export interface ComfyUIUploadResponse {
    name: string;
    subfolder: string;
    type: string;
}
export interface ComfyUIPromptResponse {
    prompt_id: string;
    number: number;
    node_errors: Record<string, any>;
}
export interface ComfyUIHistoryResponse {
    [prompt_id: string]: {
        outputs: Record<string, {
            images?: {
                filename: string;
                subfolder: string;
                type: string;
            }[];
        }>;
        status: {
            status_str: string;
            completed: boolean;
            messages: any[];
        };
    };
}
