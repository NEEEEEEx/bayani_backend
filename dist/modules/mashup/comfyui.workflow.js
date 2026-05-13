"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getComfyUIWorkflow = void 0;
const getComfyUIWorkflow = (imageFilename, promptText) => {
    return {
        "1": {
            "inputs": {
                "ckpt_name": "Juggernaut-XL_v9_RunDiffusionPhoto_v2.safetensors"
            },
            "class_type": "CheckpointLoaderSimple"
        },
        "2": {
            "inputs": {
                "text": `masterpiece, best quality, ultra high res, RAW photo, modern color photography, a hyper-realistic modern portrait of ${promptText}, intricate textures, natural cinematic lighting, sharp focus, half body frame`,
                "clip": ["1", 1]
            },
            "class_type": "CLIPTextEncode"
        },
        "3": {
            "inputs": {
                "text": "(worst quality, low quality:1.4), (vintage, sepia, monochrome, black and white:1.2), painting, drawing, sketch, illustration, anime, 3d render, cartoon, deformed, bad anatomy, bad hands, blurry, out of focus, overexposed, oversaturated, whole face isnt in frame",
                "clip": ["1", 1]
            },
            "class_type": "CLIPTextEncode"
        },
        "5": {
            "inputs": {
                "seed": Math.floor(Math.random() * 1000000000000000),
                "steps": 20,
                "cfg": 8,
                "sampler_name": "euler",
                "scheduler": "simple",
                "denoise": 1,
                "model": ["1", 0],
                "positive": ["2", 0],
                "negative": ["3", 0],
                "latent_image": ["22", 0]
            },
            "class_type": "KSampler"
        },
        "6": {
            "inputs": {
                "samples": ["5", 0],
                "vae": ["1", 2]
            },
            "class_type": "VAEDecode"
        },
        "8": {
            "inputs": {
                "image": `${imageFilename}`
            },
            "class_type": "LoadImage"
        },
        "9": {
            "inputs": {
                "enabled": true,
                "swap_model": "inswapper_128.onnx",
                "facedetection": "retinaface_resnet50",
                "face_restore_model": "none",
                "face_restore_visibility": 1,
                "codeformer_weight": 1,
                "detect_gender_input": "no",
                "detect_gender_source": "no",
                "input_faces_index": "0",
                "source_faces_index": "0",
                "console_log_level": 1,
                "input_image": ["6", 0],
                "source_image": ["8", 0]
            },
            "class_type": "ReActorFaceSwap"
        },
        "12": {
            "inputs": {
                "filename_prefix": "ComfyUI",
                "images": ["9", 0]
            },
            "class_type": "SaveImage"
        },
        "22": {
            "inputs": {
                "width": 512,
                "height": 512,
                "batch_size": 1
            },
            "class_type": "EmptyLatentImage"
        }
    };
};
exports.getComfyUIWorkflow = getComfyUIWorkflow;
//# sourceMappingURL=comfyui.workflow.js.map