# The brain's model

`clip-vit-b32-vision-bnb4.onnx` is the image half of OpenAI's CLIP ViT-B/32, as converted to ONNX and quantized to 4 bits by Xenova:
`onnx/vision_model_bnb4.onnx` from https://huggingface.co/Xenova/clip-vit-base-patch32 (58.3 MB). CLIP is MIT-licensed
(https://github.com/openai/CLIP). The text half (`onnx/text_model.onnx` from the same place) runs only in `tools/embed.mjs`.

The 4-bit file named the test drawings as well as the 8-bit one (89 MB) did, and runs at about 180 ms a guess in onnxruntime-web on one thread on an M-series Mac.
A new model file needs new `games/*/embeddings.js` and `engine/centre.js` from the same CLIP, and the new brain cache name that `node --test tests/` asks for. Players then download the brain again, and what it learnt from them with the old model is dropped.
