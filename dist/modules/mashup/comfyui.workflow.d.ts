export declare const getComfyUIWorkflow: (imageFilename: string, promptText: string) => {
    "1": {
        inputs: {
            ckpt_name: string;
        };
        class_type: string;
    };
    "2": {
        inputs: {
            text: string;
            clip: (string | number)[];
        };
        class_type: string;
    };
    "3": {
        inputs: {
            text: string;
            clip: (string | number)[];
        };
        class_type: string;
    };
    "5": {
        inputs: {
            seed: number;
            steps: number;
            cfg: number;
            sampler_name: string;
            scheduler: string;
            denoise: number;
            model: (string | number)[];
            positive: (string | number)[];
            negative: (string | number)[];
            latent_image: (string | number)[];
        };
        class_type: string;
    };
    "6": {
        inputs: {
            samples: (string | number)[];
            vae: (string | number)[];
        };
        class_type: string;
    };
    "8": {
        inputs: {
            image: string;
        };
        class_type: string;
    };
    "9": {
        inputs: {
            enabled: boolean;
            swap_model: string;
            facedetection: string;
            face_restore_model: string;
            face_restore_visibility: number;
            codeformer_weight: number;
            detect_gender_input: string;
            detect_gender_source: string;
            input_faces_index: string;
            source_faces_index: string;
            console_log_level: number;
            input_image: (string | number)[];
            source_image: (string | number)[];
        };
        class_type: string;
    };
    "12": {
        inputs: {
            filename_prefix: string;
            images: (string | number)[];
        };
        class_type: string;
    };
    "22": {
        inputs: {
            width: number;
            height: number;
            batch_size: number;
        };
        class_type: string;
    };
};
