#!/usr/bin/env node
import { createRequire } from "node:module";
import * as fs from "node:fs";
import * as path from "node:path";
import { createRequire as createRequire$1 } from "module";
//#region \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
var __require = /* #__PURE__ */ (() => createRequire(import.meta.url))();
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/backend-impl.js
var backends = /* @__PURE__ */ new Map();
var backendsSortedByPriority = [];
/**
* Register a backend.
*
* @param name - the name as a key to lookup as an execution provider.
* @param backend - the backend object.
* @param priority - an integer indicating the priority of the backend. Higher number means higher priority. if priority
* < 0, it will be considered as a 'beta' version and will not be used as a fallback backend by default.
*
* @ignore
*/
var registerBackend = (name, backend, priority) => {
	if (backend && typeof backend.init === "function" && typeof backend.createInferenceSessionHandler === "function") {
		const currentBackend = backends.get(name);
		if (currentBackend === void 0) backends.set(name, {
			backend,
			priority
		});
		else if (currentBackend.priority > priority) return;
		else if (currentBackend.priority === priority) {
			if (currentBackend.backend !== backend) throw new Error(`cannot register backend "${name}" using priority ${priority}`);
		}
		if (priority >= 0) {
			const i = backendsSortedByPriority.indexOf(name);
			if (i !== -1) backendsSortedByPriority.splice(i, 1);
			for (let i = 0; i < backendsSortedByPriority.length; i++) if (backends.get(backendsSortedByPriority[i]).priority <= priority) {
				backendsSortedByPriority.splice(i, 0, name);
				return;
			}
			backendsSortedByPriority.push(name);
		}
		return;
	}
	throw new TypeError("not a valid backend");
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/version.js
var version$1 = "1.30.0";
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/env-impl.js
var logLevelValue = "warning";
var env$1 = {
	wasm: {},
	webgl: {},
	webgpu: {},
	versions: { common: version$1 },
	set logLevel(value) {
		if (value === void 0) return;
		if (typeof value !== "string" || [
			"verbose",
			"info",
			"warning",
			"error",
			"fatal"
		].indexOf(value) === -1) throw new Error(`Unsupported logging level: ${value}`);
		logLevelValue = value;
	},
	get logLevel() {
		return logLevelValue;
	}
};
Object.defineProperty(env$1, "logLevel", { enumerable: true });
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/env.js
/**
* Represent a set of flags as a global singleton.
*/
var env = env$1;
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor-conversion-impl.js
/**
* implementation of Tensor.toDataURL()
*/
var tensorToDataURL = (tensor, options) => {
	const canvas = typeof document !== "undefined" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
	canvas.width = tensor.dims[3];
	canvas.height = tensor.dims[2];
	const pixels2DContext = canvas.getContext("2d");
	if (pixels2DContext != null) {
		let width;
		let height;
		if (options?.tensorLayout !== void 0 && options.tensorLayout === "NHWC") {
			width = tensor.dims[2];
			height = tensor.dims[3];
		} else {
			width = tensor.dims[3];
			height = tensor.dims[2];
		}
		const inputformat = options?.format !== void 0 ? options.format : "RGB";
		const norm = options?.norm;
		let normMean;
		let normBias;
		if (norm === void 0 || norm.mean === void 0) normMean = [
			255,
			255,
			255,
			255
		];
		else if (typeof norm.mean === "number") normMean = [
			norm.mean,
			norm.mean,
			norm.mean,
			norm.mean
		];
		else {
			normMean = [
				norm.mean[0],
				norm.mean[1],
				norm.mean[2],
				0
			];
			if (norm.mean[3] !== void 0) normMean[3] = norm.mean[3];
		}
		if (norm === void 0 || norm.bias === void 0) normBias = [
			0,
			0,
			0,
			0
		];
		else if (typeof norm.bias === "number") normBias = [
			norm.bias,
			norm.bias,
			norm.bias,
			norm.bias
		];
		else {
			normBias = [
				norm.bias[0],
				norm.bias[1],
				norm.bias[2],
				0
			];
			if (norm.bias[3] !== void 0) normBias[3] = norm.bias[3];
		}
		const stride = height * width;
		let rTensorPointer = 0, gTensorPointer = stride, bTensorPointer = stride * 2, aTensorPointer = -1;
		if (inputformat === "RGBA") {
			rTensorPointer = 0;
			gTensorPointer = stride;
			bTensorPointer = stride * 2;
			aTensorPointer = stride * 3;
		} else if (inputformat === "RGB") {
			rTensorPointer = 0;
			gTensorPointer = stride;
			bTensorPointer = stride * 2;
		} else if (inputformat === "RBG") {
			rTensorPointer = 0;
			bTensorPointer = stride;
			gTensorPointer = stride * 2;
		}
		for (let i = 0; i < height; i++) for (let j = 0; j < width; j++) {
			const R = (tensor.data[rTensorPointer++] - normBias[0]) * normMean[0];
			const G = (tensor.data[gTensorPointer++] - normBias[1]) * normMean[1];
			const B = (tensor.data[bTensorPointer++] - normBias[2]) * normMean[2];
			const A = aTensorPointer === -1 ? 255 : (tensor.data[aTensorPointer++] - normBias[3]) * normMean[3];
			pixels2DContext.fillStyle = "rgba(" + R + "," + G + "," + B + "," + A + ")";
			pixels2DContext.fillRect(j, i, 1, 1);
		}
		if ("toDataURL" in canvas) return canvas.toDataURL();
		else throw new Error("toDataURL is not supported");
	} else throw new Error("Can not access image data");
};
/**
* implementation of Tensor.toImageData()
*/
var tensorToImageData = (tensor, options) => {
	const pixels2DContext = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d");
	let image;
	if (pixels2DContext != null) {
		let width;
		let height;
		let channels;
		if (options?.tensorLayout !== void 0 && options.tensorLayout === "NHWC") {
			width = tensor.dims[2];
			height = tensor.dims[1];
			channels = tensor.dims[3];
		} else {
			width = tensor.dims[3];
			height = tensor.dims[2];
			channels = tensor.dims[1];
		}
		const inputformat = options !== void 0 ? options.format !== void 0 ? options.format : "RGB" : "RGB";
		const norm = options?.norm;
		let normMean;
		let normBias;
		if (norm === void 0 || norm.mean === void 0) normMean = [
			255,
			255,
			255,
			255
		];
		else if (typeof norm.mean === "number") normMean = [
			norm.mean,
			norm.mean,
			norm.mean,
			norm.mean
		];
		else {
			normMean = [
				norm.mean[0],
				norm.mean[1],
				norm.mean[2],
				255
			];
			if (norm.mean[3] !== void 0) normMean[3] = norm.mean[3];
		}
		if (norm === void 0 || norm.bias === void 0) normBias = [
			0,
			0,
			0,
			0
		];
		else if (typeof norm.bias === "number") normBias = [
			norm.bias,
			norm.bias,
			norm.bias,
			norm.bias
		];
		else {
			normBias = [
				norm.bias[0],
				norm.bias[1],
				norm.bias[2],
				0
			];
			if (norm.bias[3] !== void 0) normBias[3] = norm.bias[3];
		}
		const stride = height * width;
		if (options !== void 0) {
			if (options.format !== void 0 && channels === 4 && options.format !== "RGBA" || channels === 3 && options.format !== "RGB" && options.format !== "BGR") throw new Error("Tensor format doesn't match input tensor dims");
		}
		const step = 4;
		let rImagePointer = 0, gImagePointer = 1, bImagePointer = 2, aImagePointer = 3;
		let rTensorPointer = 0, gTensorPointer = stride, bTensorPointer = stride * 2, aTensorPointer = -1;
		if (inputformat === "RGBA") {
			rTensorPointer = 0;
			gTensorPointer = stride;
			bTensorPointer = stride * 2;
			aTensorPointer = stride * 3;
		} else if (inputformat === "RGB") {
			rTensorPointer = 0;
			gTensorPointer = stride;
			bTensorPointer = stride * 2;
		} else if (inputformat === "RBG") {
			rTensorPointer = 0;
			bTensorPointer = stride;
			gTensorPointer = stride * 2;
		}
		image = pixels2DContext.createImageData(width, height);
		for (let i = 0; i < height * width; rImagePointer += step, gImagePointer += step, bImagePointer += step, aImagePointer += step, i++) {
			image.data[rImagePointer] = (tensor.data[rTensorPointer++] - normBias[0]) * normMean[0];
			image.data[gImagePointer] = (tensor.data[gTensorPointer++] - normBias[1]) * normMean[1];
			image.data[bImagePointer] = (tensor.data[bTensorPointer++] - normBias[2]) * normMean[2];
			image.data[aImagePointer] = aTensorPointer === -1 ? 255 : (tensor.data[aTensorPointer++] - normBias[3]) * normMean[3];
		}
	} else throw new Error("Can not access image data");
	return image;
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor-factory-impl.js
/**
* Create a new tensor object from image object
*
* @param buffer - Extracted image buffer data - assuming RGBA format
* @param imageFormat - input image configuration - required configurations height, width, format
* @param tensorFormat - output tensor configuration - Default is RGB format
*/
var bufferToTensor = (buffer, options) => {
	if (buffer === void 0) throw new Error("Image buffer must be defined");
	if (options.height === void 0 || options.width === void 0) throw new Error("Image height and width must be defined");
	if (options.tensorLayout === "NHWC") throw new Error("NHWC Tensor layout is not supported yet");
	const { height, width } = options;
	const norm = options.norm ?? {
		mean: 255,
		bias: 0
	};
	let normMean;
	let normBias;
	if (typeof norm.mean === "number") normMean = [
		norm.mean,
		norm.mean,
		norm.mean,
		norm.mean
	];
	else normMean = [
		norm.mean[0],
		norm.mean[1],
		norm.mean[2],
		norm.mean[3] ?? 255
	];
	if (typeof norm.bias === "number") normBias = [
		norm.bias,
		norm.bias,
		norm.bias,
		norm.bias
	];
	else normBias = [
		norm.bias[0],
		norm.bias[1],
		norm.bias[2],
		norm.bias[3] ?? 0
	];
	const inputformat = options.format !== void 0 ? options.format : "RGBA";
	const outputformat = options.tensorFormat !== void 0 ? options.tensorFormat !== void 0 ? options.tensorFormat : "RGB" : "RGB";
	const stride = height * width;
	const float32Data = outputformat === "RGBA" ? new Float32Array(stride * 4) : new Float32Array(stride * 3);
	let step = 4, rImagePointer = 0, gImagePointer = 1, bImagePointer = 2, aImagePointer = 3;
	let rTensorPointer = 0, gTensorPointer = stride, bTensorPointer = stride * 2, aTensorPointer = -1;
	if (inputformat === "RGB") {
		step = 3;
		rImagePointer = 0;
		gImagePointer = 1;
		bImagePointer = 2;
		aImagePointer = -1;
	}
	if (outputformat === "RGBA") aTensorPointer = stride * 3;
	else if (outputformat === "RBG") {
		rTensorPointer = 0;
		bTensorPointer = stride;
		gTensorPointer = stride * 2;
	} else if (outputformat === "BGR") {
		bTensorPointer = 0;
		gTensorPointer = stride;
		rTensorPointer = stride * 2;
	}
	for (let i = 0; i < stride; i++, rImagePointer += step, bImagePointer += step, gImagePointer += step, aImagePointer += step) {
		float32Data[rTensorPointer++] = (buffer[rImagePointer] + normBias[0]) / normMean[0];
		float32Data[gTensorPointer++] = (buffer[gImagePointer] + normBias[1]) / normMean[1];
		float32Data[bTensorPointer++] = (buffer[bImagePointer] + normBias[2]) / normMean[2];
		if (aTensorPointer !== -1 && aImagePointer !== -1) float32Data[aTensorPointer++] = (buffer[aImagePointer] + normBias[3]) / normMean[3];
	}
	return outputformat === "RGBA" ? new Tensor$1("float32", float32Data, [
		1,
		4,
		height,
		width
	]) : new Tensor$1("float32", float32Data, [
		1,
		3,
		height,
		width
	]);
};
/**
* implementation of Tensor.fromImage().
*/
var tensorFromImage = async (image, options) => {
	const isHTMLImageEle = typeof HTMLImageElement !== "undefined" && image instanceof HTMLImageElement;
	const isImageDataEle = typeof ImageData !== "undefined" && image instanceof ImageData;
	const isImageBitmap = typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap;
	const isString = typeof image === "string";
	let data;
	let bufferToTensorOptions = options ?? {};
	const createCanvas = () => {
		if (typeof document !== "undefined") return document.createElement("canvas");
		else if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(1, 1);
		else throw new Error("Canvas is not supported");
	};
	const createCanvasContext = (canvas) => {
		if (typeof HTMLCanvasElement !== "undefined" && canvas instanceof HTMLCanvasElement) return canvas.getContext("2d");
		else if (canvas instanceof OffscreenCanvas) return canvas.getContext("2d");
		else return null;
	};
	if (isHTMLImageEle) {
		const canvas = createCanvas();
		canvas.width = image.width;
		canvas.height = image.height;
		const pixels2DContext = createCanvasContext(canvas);
		if (pixels2DContext != null) {
			let height = image.height;
			let width = image.width;
			if (options !== void 0 && options.resizedHeight !== void 0 && options.resizedWidth !== void 0) {
				height = options.resizedHeight;
				width = options.resizedWidth;
			}
			if (options !== void 0) {
				bufferToTensorOptions = options;
				if (options.tensorFormat !== void 0) throw new Error("Image input config format must be RGBA for HTMLImageElement");
				else bufferToTensorOptions.tensorFormat = "RGBA";
				bufferToTensorOptions.height = height;
				bufferToTensorOptions.width = width;
			} else {
				bufferToTensorOptions.tensorFormat = "RGBA";
				bufferToTensorOptions.height = height;
				bufferToTensorOptions.width = width;
			}
			pixels2DContext.drawImage(image, 0, 0);
			data = pixels2DContext.getImageData(0, 0, width, height).data;
		} else throw new Error("Can not access image data");
	} else if (isImageDataEle) {
		let height;
		let width;
		if (options !== void 0 && options.resizedWidth !== void 0 && options.resizedHeight !== void 0) {
			height = options.resizedHeight;
			width = options.resizedWidth;
		} else {
			height = image.height;
			width = image.width;
		}
		if (options !== void 0) bufferToTensorOptions = options;
		bufferToTensorOptions.format = "RGBA";
		bufferToTensorOptions.height = height;
		bufferToTensorOptions.width = width;
		if (options !== void 0) {
			const tempCanvas = createCanvas();
			tempCanvas.width = width;
			tempCanvas.height = height;
			const pixels2DContext = createCanvasContext(tempCanvas);
			if (pixels2DContext != null) {
				pixels2DContext.putImageData(image, 0, 0);
				data = pixels2DContext.getImageData(0, 0, width, height).data;
			} else throw new Error("Can not access image data");
		} else data = image.data;
	} else if (isImageBitmap) {
		if (options === void 0) throw new Error("Please provide image config with format for Imagebitmap");
		const canvas = createCanvas();
		canvas.width = image.width;
		canvas.height = image.height;
		const pixels2DContext = createCanvasContext(canvas);
		if (pixels2DContext != null) {
			const height = image.height;
			const width = image.width;
			pixels2DContext.drawImage(image, 0, 0, width, height);
			data = pixels2DContext.getImageData(0, 0, width, height).data;
			bufferToTensorOptions.height = height;
			bufferToTensorOptions.width = width;
			return bufferToTensor(data, bufferToTensorOptions);
		} else throw new Error("Can not access image data");
	} else if (isString) return new Promise((resolve, reject) => {
		const canvas = createCanvas();
		const context = createCanvasContext(canvas);
		if (!image || !context) return reject();
		const newImage = new Image();
		newImage.crossOrigin = "Anonymous";
		newImage.src = image;
		newImage.onload = () => {
			canvas.width = newImage.width;
			canvas.height = newImage.height;
			context.drawImage(newImage, 0, 0, canvas.width, canvas.height);
			const img = context.getImageData(0, 0, canvas.width, canvas.height);
			bufferToTensorOptions.height = canvas.height;
			bufferToTensorOptions.width = canvas.width;
			resolve(bufferToTensor(img.data, bufferToTensorOptions));
		};
	});
	else throw new Error("Input data provided is not supported - aborted tensor creation");
	if (data !== void 0) return bufferToTensor(data, bufferToTensorOptions);
	else throw new Error("Input data provided is not supported - aborted tensor creation");
};
/**
* implementation of Tensor.fromTexture().
*/
var tensorFromTexture = (texture, options) => {
	const { width, height, download, dispose } = options;
	return new Tensor$1({
		location: "texture",
		type: "float32",
		texture,
		dims: [
			1,
			height,
			width,
			4
		],
		download,
		dispose
	});
};
/**
* implementation of Tensor.fromGpuBuffer().
*/
var tensorFromGpuBuffer = (gpuBuffer, options) => {
	const { dataType, dims, download, dispose } = options;
	return new Tensor$1({
		location: "gpu-buffer",
		type: dataType ?? "float32",
		gpuBuffer,
		dims,
		download,
		dispose
	});
};
/**
* implementation of Tensor.fromMLTensor().
*/
var tensorFromMLTensor = (mlTensor, options) => {
	const { dataType, dims, download, dispose } = options;
	return new Tensor$1({
		location: "ml-tensor",
		type: dataType ?? "float32",
		mlTensor,
		dims,
		download,
		dispose
	});
};
/**
* implementation of Tensor.fromPinnedBuffer().
*/
var tensorFromPinnedBuffer = (type, buffer, dims) => new Tensor$1({
	location: "cpu-pinned",
	type,
	data: buffer,
	dims: dims ?? [buffer.length]
});
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor-impl-type-mapping.js
var NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP = /* @__PURE__ */ new Map([
	["float32", Float32Array],
	["uint8", Uint8Array],
	["int8", Int8Array],
	["uint16", Uint16Array],
	["int16", Int16Array],
	["int32", Int32Array],
	["bool", Uint8Array],
	["float64", Float64Array],
	["uint32", Uint32Array],
	["int4", Uint8Array],
	["uint4", Uint8Array]
]);
var NUMERIC_TENSOR_TYPEDARRAY_TO_TYPE_MAP = /* @__PURE__ */ new Map([
	[Float32Array, "float32"],
	[Uint8Array, "uint8"],
	[Int8Array, "int8"],
	[Uint16Array, "uint16"],
	[Int16Array, "int16"],
	[Int32Array, "int32"],
	[Float64Array, "float64"],
	[Uint32Array, "uint32"]
]);
var isTypedArrayChecked = false;
var checkTypedArray = () => {
	if (!isTypedArrayChecked) {
		isTypedArrayChecked = true;
		const isBigInt64ArrayAvailable = typeof BigInt64Array !== "undefined" && BigInt64Array.from;
		const isBigUint64ArrayAvailable = typeof BigUint64Array !== "undefined" && BigUint64Array.from;
		const Float16Array = globalThis.Float16Array;
		const isFloat16ArrayAvailable = typeof Float16Array !== "undefined" && Float16Array.from;
		if (isBigInt64ArrayAvailable) {
			NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.set("int64", BigInt64Array);
			NUMERIC_TENSOR_TYPEDARRAY_TO_TYPE_MAP.set(BigInt64Array, "int64");
		}
		if (isBigUint64ArrayAvailable) {
			NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.set("uint64", BigUint64Array);
			NUMERIC_TENSOR_TYPEDARRAY_TO_TYPE_MAP.set(BigUint64Array, "uint64");
		}
		if (isFloat16ArrayAvailable) {
			NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.set("float16", Float16Array);
			NUMERIC_TENSOR_TYPEDARRAY_TO_TYPE_MAP.set(Float16Array, "float16");
		} else NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.set("float16", Uint16Array);
	}
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor-utils-impl.js
/**
* calculate size from dims.
*
* @param dims the dims array. May be an illegal input.
*/
var calculateSize = (dims) => {
	let size = 1;
	for (let i = 0; i < dims.length; i++) {
		const dim = dims[i];
		if (typeof dim !== "number" || !Number.isSafeInteger(dim)) throw new TypeError(`dims[${i}] must be an integer, got: ${dim}`);
		if (dim < 0) throw new RangeError(`dims[${i}] must be a non-negative integer, got: ${dim}`);
		size *= dim;
	}
	return size;
};
/**
* implementation of Tensor.reshape()
*/
var tensorReshape = (tensor, dims) => {
	switch (tensor.location) {
		case "cpu": return new Tensor$1(tensor.type, tensor.data, dims);
		case "cpu-pinned": return new Tensor$1({
			location: "cpu-pinned",
			data: tensor.data,
			type: tensor.type,
			dims
		});
		case "texture": return new Tensor$1({
			location: "texture",
			texture: tensor.texture,
			type: tensor.type,
			dims
		});
		case "gpu-buffer": return new Tensor$1({
			location: "gpu-buffer",
			gpuBuffer: tensor.gpuBuffer,
			type: tensor.type,
			dims
		});
		case "ml-tensor": return new Tensor$1({
			location: "ml-tensor",
			mlTensor: tensor.mlTensor,
			type: tensor.type,
			dims
		});
		default: throw new Error(`tensorReshape: tensor location ${tensor.location} is not supported`);
	}
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor-impl.js
/**
* the implementation of Tensor interface.
*
* @ignore
*/
var Tensor$1 = class {
	/**
	* implementation.
	*/
	constructor(arg0, arg1, arg2) {
		checkTypedArray();
		let type;
		let dims;
		if (typeof arg0 === "object" && "location" in arg0) {
			this.dataLocation = arg0.location;
			type = arg0.type;
			dims = arg0.dims;
			switch (arg0.location) {
				case "cpu-pinned": {
					const expectedTypedArrayConstructor = NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.get(type);
					if (!expectedTypedArrayConstructor) throw new TypeError(`unsupported type "${type}" to create tensor from pinned buffer`);
					if (!(arg0.data instanceof expectedTypedArrayConstructor)) throw new TypeError(`buffer should be of type ${expectedTypedArrayConstructor.name}`);
					this.cpuData = arg0.data;
					break;
				}
				case "texture":
					if (type !== "float32") throw new TypeError(`unsupported type "${type}" to create tensor from texture`);
					this.gpuTextureData = arg0.texture;
					this.downloader = arg0.download;
					this.disposer = arg0.dispose;
					break;
				case "gpu-buffer":
					if (type !== "float32" && type !== "float16" && type !== "int32" && type !== "int64" && type !== "uint32" && type !== "uint8" && type !== "bool" && type !== "uint4" && type !== "int4") throw new TypeError(`unsupported type "${type}" to create tensor from gpu buffer`);
					this.gpuBufferData = arg0.gpuBuffer;
					this.downloader = arg0.download;
					this.disposer = arg0.dispose;
					break;
				case "ml-tensor":
					if (type !== "float32" && type !== "float16" && type !== "int32" && type !== "int64" && type !== "uint32" && type !== "uint64" && type !== "int8" && type !== "uint8" && type !== "bool" && type !== "uint4" && type !== "int4") throw new TypeError(`unsupported type "${type}" to create tensor from MLTensor`);
					this.mlTensorData = arg0.mlTensor;
					this.downloader = arg0.download;
					this.disposer = arg0.dispose;
					break;
				default: throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
			}
		} else {
			let data;
			let maybeDims;
			if (typeof arg0 === "string") {
				type = arg0;
				maybeDims = arg2;
				if (arg0 === "string") {
					if (!Array.isArray(arg1)) throw new TypeError("A string tensor's data must be a string array.");
					data = arg1;
				} else {
					const typedArrayConstructor = NUMERIC_TENSOR_TYPE_TO_TYPEDARRAY_MAP.get(arg0);
					if (typedArrayConstructor === void 0) throw new TypeError(`Unsupported tensor type: ${arg0}.`);
					if (Array.isArray(arg1)) {
						if (arg0 === "float16" && typedArrayConstructor === Uint16Array || arg0 === "uint4" || arg0 === "int4") throw new TypeError(`Creating a ${arg0} tensor from number array is not supported. Please use ${typedArrayConstructor.name} as data.`);
						else if (arg0 === "uint64" || arg0 === "int64") data = typedArrayConstructor.from(arg1, BigInt);
						else data = typedArrayConstructor.from(arg1);
					} else if (arg1 instanceof typedArrayConstructor) data = arg1;
					else if (arg1 instanceof Uint8ClampedArray) {
						if (arg0 === "uint8") data = Uint8Array.from(arg1);
						else throw new TypeError(`A Uint8ClampedArray tensor's data must be type of uint8`);
					} else if (arg0 === "float16" && arg1 instanceof Uint16Array && typedArrayConstructor !== Uint16Array) data = new globalThis.Float16Array(arg1.buffer, arg1.byteOffset, arg1.length);
					else throw new TypeError(`A ${type} tensor's data must be type of ${typedArrayConstructor}`);
				}
			} else {
				maybeDims = arg1;
				if (Array.isArray(arg0)) {
					if (arg0.length === 0) throw new TypeError("Tensor type cannot be inferred from an empty array.");
					const firstElementType = typeof arg0[0];
					if (firstElementType === "string") {
						type = "string";
						data = arg0;
					} else if (firstElementType === "boolean") {
						type = "bool";
						data = Uint8Array.from(arg0);
					} else throw new TypeError(`Invalid element type of data array: ${firstElementType}.`);
				} else if (arg0 instanceof Uint8ClampedArray) {
					type = "uint8";
					data = Uint8Array.from(arg0);
				} else {
					const mappedType = NUMERIC_TENSOR_TYPEDARRAY_TO_TYPE_MAP.get(arg0.constructor);
					if (mappedType === void 0) throw new TypeError(`Unsupported type for tensor data: ${arg0.constructor}.`);
					type = mappedType;
					data = arg0;
				}
			}
			if (maybeDims === void 0) maybeDims = [data.length];
			else if (!Array.isArray(maybeDims)) throw new TypeError("A tensor's dims must be a number array");
			dims = maybeDims;
			this.cpuData = data;
			this.dataLocation = "cpu";
		}
		const size = calculateSize(dims);
		if (this.cpuData && size !== this.cpuData.length) {
			if ((type === "uint4" || type === "int4") && Math.ceil(size / 2) === this.cpuData.length) {} else throw new Error(`Tensor's size(${size}) does not match data length(${this.cpuData.length}).`);
		}
		this.type = type;
		this.dims = dims;
		this.size = size;
	}
	static async fromImage(image, options) {
		return tensorFromImage(image, options);
	}
	static fromTexture(texture, options) {
		return tensorFromTexture(texture, options);
	}
	static fromGpuBuffer(gpuBuffer, options) {
		return tensorFromGpuBuffer(gpuBuffer, options);
	}
	static fromMLTensor(mlTensor, options) {
		return tensorFromMLTensor(mlTensor, options);
	}
	static fromPinnedBuffer(type, buffer, dims) {
		return tensorFromPinnedBuffer(type, buffer, dims);
	}
	toDataURL(options) {
		return tensorToDataURL(this, options);
	}
	toImageData(options) {
		return tensorToImageData(this, options);
	}
	get data() {
		this.ensureValid();
		if (!this.cpuData) throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
		return this.cpuData;
	}
	get location() {
		return this.dataLocation;
	}
	get texture() {
		this.ensureValid();
		if (!this.gpuTextureData) throw new Error("The data is not stored as a WebGL texture.");
		return this.gpuTextureData;
	}
	get gpuBuffer() {
		this.ensureValid();
		if (!this.gpuBufferData) throw new Error("The data is not stored as a WebGPU buffer.");
		return this.gpuBufferData;
	}
	get mlTensor() {
		this.ensureValid();
		if (!this.mlTensorData) throw new Error("The data is not stored as a WebNN MLTensor.");
		return this.mlTensorData;
	}
	async getData(releaseData) {
		this.ensureValid();
		switch (this.dataLocation) {
			case "cpu":
			case "cpu-pinned": return this.data;
			case "texture":
			case "gpu-buffer":
			case "ml-tensor":
				if (!this.downloader) throw new Error("The current tensor is not created with a specified data downloader.");
				if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
				try {
					this.isDownloading = true;
					const data = await this.downloader();
					this.downloader = void 0;
					this.dataLocation = "cpu";
					this.cpuData = data;
					if (releaseData && this.disposer) {
						this.disposer();
						this.disposer = void 0;
					}
					return data;
				} finally {
					this.isDownloading = false;
				}
			default: throw new Error(`cannot get data from location: ${this.dataLocation}`);
		}
	}
	dispose() {
		if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
		if (this.disposer) {
			this.disposer();
			this.disposer = void 0;
		}
		this.cpuData = void 0;
		this.gpuTextureData = void 0;
		this.gpuBufferData = void 0;
		this.mlTensorData = void 0;
		this.downloader = void 0;
		this.isDownloading = void 0;
		this.dataLocation = "none";
	}
	ensureValid() {
		if (this.dataLocation === "none") throw new Error("The tensor is disposed.");
	}
	reshape(dims) {
		this.ensureValid();
		if (this.downloader || this.disposer) throw new Error("Cannot reshape a tensor that owns GPU resource.");
		return tensorReshape(this, dims);
	}
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/tensor.js
var Tensor = Tensor$1;
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-common@1.30.0/node_modules/onnxruntime-common/dist/esm/trace.js
/**
* @ignore
*/
var TRACE = (deviceType, label) => {
	if (typeof env$1.trace === "undefined" ? !env$1.wasm.trace : !env$1.trace) return;
	console.timeStamp(`${deviceType}::ORT::${label}`);
};
var TRACE_FUNC = (msg, extraMsg) => {
	const stack = (/* @__PURE__ */ new Error()).stack?.split(/\r\n|\r|\n/g) || [];
	let hasTraceFunc = false;
	for (let i = 0; i < stack.length; i++) {
		if (hasTraceFunc && !stack[i].includes("TRACE_FUNC")) {
			let label = `FUNC_${msg}::${stack[i].trim().split(" ")[1]}`;
			if (extraMsg) label += `::${extraMsg}`;
			TRACE("CPU", label);
			return;
		}
		if (stack[i].includes("TRACE_FUNC")) hasTraceFunc = true;
	}
};
/**
* @ignore
*/
var TRACE_FUNC_BEGIN = (extraMsg) => {
	if (typeof env$1.trace === "undefined" ? !env$1.wasm.trace : !env$1.trace) return;
	TRACE_FUNC("BEGIN", extraMsg);
};
/**
* @ignore
*/
var TRACE_FUNC_END = (extraMsg) => {
	if (typeof env$1.trace === "undefined" ? !env$1.wasm.trace : !env$1.trace) return;
	TRACE_FUNC("END", extraMsg);
};
/**
* @ignore
*/
var TRACE_EVENT_BEGIN = (extraMsg) => {
	if (typeof env$1.trace === "undefined" ? !env$1.wasm.trace : !env$1.trace) return;
	console.time(`ORT::${extraMsg}`);
};
/**
* @ignore
*/
var TRACE_EVENT_END = (extraMsg) => {
	if (typeof env$1.trace === "undefined" ? !env$1.wasm.trace : !env$1.trace) return;
	console.timeEnd(`ORT::${extraMsg}`);
};
//#endregion
//#region ../node_modules/.pnpm/onnxruntime-web@1.30.0/node_modules/onnxruntime-web/dist/ort.node.min.mjs
/*!
* ONNX Runtime Web v1.30.0
* Copyright (c) Microsoft Corporation. All rights reserved.
* Licensed under the MIT License.
*/
var require$1 = createRequire$1(import.meta.url);
var pe = Object.defineProperty;
var Et = Object.getOwnPropertyDescriptor;
var St = Object.getOwnPropertyNames;
var ht = Object.prototype.hasOwnProperty;
var de = ((e) => typeof require$1 < "u" ? require$1 : typeof Proxy < "u" ? new Proxy(e, { get: (t, n) => (typeof require$1 < "u" ? require$1 : t)[n] }) : e)(function(e) {
	if (typeof require$1 < "u") return require$1.apply(this, arguments);
	throw Error("Dynamic require of \"" + e + "\" is not supported");
});
var C = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (o) {
		throw n = [o], o;
	}
};
var Ot = (e, t) => {
	for (var n in t) pe(e, n, {
		get: t[n],
		enumerable: !0
	});
};
var It = (e, t, n, o) => {
	if (t && typeof t == "object" || typeof t == "function") for (let r of St(t)) !ht.call(e, r) && r !== n && pe(e, r, {
		get: () => t[r],
		enumerable: !(o = Et(t, r)) || o.enumerable
	});
	return e;
};
var Tt = (e) => It(pe({}, "__esModule", { value: !0 }), e);
var j;
var ne = C(() => {
	"use strict";
	j = !!(typeof process < "u" && process.versions && process.versions.node);
});
var Ae;
var Lt;
var Bt;
var $;
var xe;
var ve;
var _t;
var Pt;
var Dt;
var vt;
var Ue;
var Ce;
var me = C(() => {
	"use strict";
	ne();
	Ae = j || typeof location > "u" ? void 0 : location.origin, Lt = import.meta.url > "file:" && import.meta.url < "file;", Bt = () => {
		if (!j) {
			if (Lt) return new URL(new URL("ort.node.min.mjs", import.meta.url).href, Ae).href;
			return import.meta.url;
		}
	}, $ = Bt(), xe = () => {
		if ($ && !$.startsWith("blob:")) return $.substring(0, $.lastIndexOf("/") + 1);
	}, ve = (e, t) => {
		try {
			let n = t ?? $;
			return (n ? new URL(e, n) : new URL(e)).origin === Ae;
		} catch {
			return !1;
		}
	}, _t = (e, t) => {
		let n = t ?? $;
		try {
			return (n ? new URL(e, n) : new URL(e)).href;
		} catch {
			return;
		}
	}, Pt = (e, t) => `${t ?? "./"}${e}`, Dt = async (e) => {
		let n = await (await fetch(e, { credentials: "same-origin" })).blob();
		return URL.createObjectURL(n);
	}, vt = async (e) => (await import(
		/*webpackIgnore:true*/
		/*@vite-ignore*/
		e
)).default, Ue = void 0, Ce = async (e, t, n, o) => {
		let r = Ue && !(e || t);
		if (r) if ($) r = ve($) || o && !n;
		else if (o && !n) r = !0;
		else throw new Error("cannot determine the script source URL.");
		if (r) return [void 0, Ue];
		{
			let a = "ort-wasm-simd-threaded.mjs", s = e ?? _t(a, t), i = !j && n && s && !ve(s, t), u = i ? await Dt(s) : s ?? Pt(a, t);
			return [i ? u : void 0, await vt(u)];
		}
	};
});
var be;
var we;
var oe;
var Me;
var Ut;
var At;
var xt;
var We;
var E;
var V = C(() => {
	"use strict";
	me();
	we = !1, oe = !1, Me = !1, Ut = () => {
		if (typeof SharedArrayBuffer > "u") return !1;
		try {
			return typeof MessageChannel < "u" && new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)), WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				5,
				4,
				1,
				3,
				1,
				1,
				10,
				11,
				1,
				9,
				0,
				65,
				0,
				254,
				16,
				2,
				0,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, At = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				4,
				1,
				96,
				0,
				0,
				3,
				2,
				1,
				0,
				10,
				30,
				1,
				28,
				0,
				65,
				0,
				253,
				15,
				253,
				12,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				253,
				186,
				1,
				26,
				11
			]));
		} catch {
			return !1;
		}
	}, xt = () => {
		try {
			return WebAssembly.validate(new Uint8Array([
				0,
				97,
				115,
				109,
				1,
				0,
				0,
				0,
				1,
				5,
				1,
				96,
				0,
				1,
				123,
				3,
				2,
				1,
				0,
				10,
				19,
				1,
				17,
				0,
				65,
				1,
				253,
				15,
				65,
				2,
				253,
				15,
				65,
				3,
				253,
				15,
				253,
				147,
				2,
				11
			]));
		} catch {
			return !1;
		}
	}, We = async (e) => {
		if (we) return Promise.resolve();
		if (oe) throw new Error("multiple calls to 'initializeWebAssembly()' detected.");
		if (Me) throw new Error("previous call to 'initializeWebAssembly()' failed.");
		oe = !0;
		let t = e.initTimeout, n = e.numThreads;
		if (e.simd !== !1) {
			if (e.simd === "relaxed") {
				if (!xt()) throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.");
			} else if (!At()) throw new Error("WebAssembly SIMD is not supported in the current environment.");
		}
		let o = Ut();
		n > 1 && !o && (typeof self < "u" && !self.crossOriginIsolated && console.warn("env.wasm.numThreads is set to " + n + ", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."), console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."), e.numThreads = n = 1);
		let r = e.wasmPaths, a = typeof r == "string" ? r : void 0, s = r?.mjs, i = s?.href ?? s, u = r?.wasm, l = u?.href ?? u, w = e.wasmBinary, [f, c] = await Ce(i, a, n > 1, !!w || !!l), p = !1, S = [];
		if (t > 0 && S.push(new Promise((h) => {
			setTimeout(() => {
				p = !0, h();
			}, t);
		})), S.push(new Promise((h, P) => {
			let m = { numThreads: n };
			if (w) m.wasmBinary = w, m.locateFile = (b) => b;
			else if (l || a) m.locateFile = (b) => l ?? a + b;
			else if (i && i.indexOf("blob:") !== 0) m.locateFile = (b) => new URL(b, i).href;
			else if (f) {
				let b = xe();
				b && (m.locateFile = (M) => b + M);
			}
			c(m).then((b) => {
				oe = !1, we = !0, be = b, h(), f && URL.revokeObjectURL(f);
			}, (b) => {
				oe = !1, Me = !0, P(b);
			});
		})), await Promise.race(S), p) throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`);
	}, E = () => {
		if (we && be) return be;
		throw new Error("WebAssembly is not initialized yet.");
	};
});
var A;
var Q;
var g;
var se = C(() => {
	"use strict";
	V();
	A = (e, t) => {
		let n = E(), o = n.lengthBytesUTF8(e) + 1, r = n._malloc(o);
		return n.stringToUTF8(e, r, o), t.push(r), r;
	}, Q = (e, t, n, o) => {
		if (typeof e == "object" && e !== null) {
			if (n.has(e)) throw new Error("Circular reference in options");
			n.add(e);
		}
		Object.entries(e).forEach(([r, a]) => {
			let s = t ? t + r : r;
			if (typeof a == "object") Q(a, s + ".", n, o);
			else if (typeof a == "string" || typeof a == "number") o(s, a.toString());
			else if (typeof a == "boolean") o(s, a ? "1" : "0");
			else throw new Error(`Can't handle extra config type: ${typeof a}`);
		});
	}, g = (e) => {
		let t = E(), n = t.stackSave();
		try {
			let o = t.PTR_SIZE, r = t.stackAlloc(2 * o);
			t._OrtGetLastError(r, r + o);
			let a = Number(t.getValue(r, o === 4 ? "i32" : "i64")), s = t.getValue(r + o, "*"), i = s ? t.UTF8ToString(s) : "";
			throw new Error(`${e} ERROR_CODE: ${a}, ERROR_MESSAGE: ${i}`);
		} finally {
			t.stackRestore(n);
		}
	};
});
var ke;
var Fe = C(() => {
	"use strict";
	V();
	se();
	ke = (e) => {
		let t = E(), n = 0, o = [], r = e || {};
		try {
			if (e?.logSeverityLevel === void 0) r.logSeverityLevel = 2;
			else if (typeof e.logSeverityLevel != "number" || !Number.isInteger(e.logSeverityLevel) || e.logSeverityLevel < 0 || e.logSeverityLevel > 4) throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);
			if (e?.logVerbosityLevel === void 0) r.logVerbosityLevel = 0;
			else if (typeof e.logVerbosityLevel != "number" || !Number.isInteger(e.logVerbosityLevel)) throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);
			e?.terminate === void 0 && (r.terminate = !1);
			let a = 0;
			return e?.tag !== void 0 && (a = A(e.tag, o)), n = t._OrtCreateRunOptions(r.logSeverityLevel, r.logVerbosityLevel, !!r.terminate, a), n === 0 && g("Can't create run options."), e?.extra !== void 0 && Q(e.extra, "", /* @__PURE__ */ new WeakSet(), (s, i) => {
				let u = A(s, o), l = A(i, o);
				t._OrtAddRunConfigEntry(n, u, l) !== 0 && g(`Can't set a run config entry: ${s} - ${i}.`);
			}), [n, o];
		} catch (a) {
			throw n !== 0 && t._OrtReleaseRunOptions(n), o.forEach((s) => t._free(s)), a;
		}
	};
});
var Ct;
var Mt;
var Wt;
var q;
var kt;
var Re;
var Ne = C(() => {
	"use strict";
	V();
	se();
	Ct = (e) => {
		switch (e) {
			case "disabled": return 0;
			case "basic": return 1;
			case "extended": return 2;
			case "layout": return 3;
			case "all": return 99;
			default: throw new Error(`unsupported graph optimization level: ${e}`);
		}
	}, Mt = (e) => {
		switch (e) {
			case "sequential": return 0;
			case "parallel": return 1;
			default: throw new Error(`unsupported execution mode: ${e}`);
		}
	}, Wt = (e) => {
		e.extra || (e.extra = {}), e.extra.session || (e.extra.session = {});
		let t = e.extra.session;
		t.use_ort_model_bytes_directly || (t.use_ort_model_bytes_directly = "1"), e.executionProviders && e.executionProviders.some((n) => (typeof n == "string" ? n : n.name) === "webgpu") && (e.enableMemPattern = !1);
	}, q = (e, t, n, o) => {
		let r = A(t, o), a = A(n, o);
		E()._OrtAddSessionConfigEntry(e, r, a) !== 0 && g(`Can't set a session config entry: ${t} - ${n}.`);
	}, kt = async (e, t, n) => {
		let o = t.executionProviders;
		for (let r of o) {
			let a = typeof r == "string" ? r : r.name, s = [];
			switch (a) {
				case "webnn":
					if (a = "WEBNN", q(e, "session.disable_quant_qdq", "1", n), q(e, "session.disable_qdq_constant_folding", "1", n), typeof r != "string") {
						let c = r?.deviceType;
						c && q(e, "deviceType", c, n);
					}
					break;
				case "webgpu":
					if (a = "JS", typeof r != "string") {
						let f = r;
						if (f?.preferredLayout) {
							if (f.preferredLayout !== "NCHW" && f.preferredLayout !== "NHWC") throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${f.preferredLayout}`);
							q(e, "preferredLayout", f.preferredLayout, n);
						}
					}
					break;
				case "wasm":
				case "cpu": continue;
				default: throw new Error(`not supported execution provider: ${a}`);
			}
			let i = A(a, n), u = s.length, l = 0, w = 0;
			if (u > 0) {
				l = E()._malloc(u * E().PTR_SIZE), n.push(l), w = E()._malloc(u * E().PTR_SIZE), n.push(w);
				for (let f = 0; f < u; f++) E().setValue(l + f * E().PTR_SIZE, s[f][0], "*"), E().setValue(w + f * E().PTR_SIZE, s[f][1], "*");
			}
			await E()._OrtAppendExecutionProvider(e, i, l, w, u) !== 0 && g(`Can't append execution provider: ${a}.`);
		}
	}, Re = async (e) => {
		let t = E(), n = 0, o = [], r = e || {};
		Wt(r);
		try {
			let a = Ct(r.graphOptimizationLevel ?? "all"), s = Mt(r.executionMode ?? "sequential"), i = typeof r.logId == "string" ? A(r.logId, o) : 0, u = r.logSeverityLevel ?? 2;
			if (!Number.isInteger(u) || u < 0 || u > 4) throw new Error(`log severity level is not valid: ${u}`);
			let l = r.logVerbosityLevel ?? 0;
			if (!Number.isInteger(l) || l < 0 || l > 4) throw new Error(`log verbosity level is not valid: ${l}`);
			let w = typeof r.optimizedModelFilePath == "string" ? A(r.optimizedModelFilePath, o) : 0;
			if (n = t._OrtCreateSessionOptions(a, !!r.enableCpuMemArena, !!r.enableMemPattern, s, !!r.enableProfiling, 0, i, u, l, w), n === 0 && g("Can't create session options."), r.executionProviders && await kt(n, r, o), r.enableGraphCapture !== void 0) {
				if (typeof r.enableGraphCapture != "boolean") throw new Error(`enableGraphCapture must be a boolean value: ${r.enableGraphCapture}`);
				q(n, "enableGraphCapture", r.enableGraphCapture.toString(), o);
			}
			if (r.freeDimensionOverrides) for (let [f, c] of Object.entries(r.freeDimensionOverrides)) {
				if (typeof f != "string") throw new Error(`free dimension override name must be a string: ${f}`);
				if (typeof c != "number" || !Number.isInteger(c) || c < 0) throw new Error(`free dimension override value must be a non-negative integer: ${c}`);
				let p = A(f, o);
				t._OrtAddFreeDimensionOverride(n, p, c) !== 0 && g(`Can't set a free dimension override: ${f} - ${c}.`);
			}
			return r.extra !== void 0 && Q(r.extra, "", /* @__PURE__ */ new WeakSet(), (f, c) => {
				q(n, f, c, o);
			}), [n, o];
		} catch (a) {
			throw n !== 0 && t._OrtReleaseSessionOptions(n) !== 0 && g("Can't release session options."), o.forEach((s) => t._free(s)), a;
		}
	};
});
var J;
var ae;
var Y;
var Ge;
var je;
var ie;
var ue;
var $e;
var ge = C(() => {
	"use strict";
	J = (e) => {
		switch (e) {
			case "int8": return 3;
			case "uint8": return 2;
			case "bool": return 9;
			case "int16": return 5;
			case "uint16": return 4;
			case "int32": return 6;
			case "uint32": return 12;
			case "float16": return 10;
			case "float32": return 1;
			case "float64": return 11;
			case "string": return 8;
			case "int64": return 7;
			case "uint64": return 13;
			case "int4": return 22;
			case "uint4": return 21;
			default: throw new Error(`unsupported data type: ${e}`);
		}
	}, ae = (e) => {
		switch (e) {
			case 3: return "int8";
			case 2: return "uint8";
			case 9: return "bool";
			case 5: return "int16";
			case 4: return "uint16";
			case 6: return "int32";
			case 12: return "uint32";
			case 10: return "float16";
			case 1: return "float32";
			case 11: return "float64";
			case 8: return "string";
			case 7: return "int64";
			case 13: return "uint64";
			case 22: return "int4";
			case 21: return "uint4";
			default: throw new Error(`unsupported data type: ${e}`);
		}
	}, Y = (e, t) => {
		let n = [
			-1,
			4,
			1,
			1,
			2,
			2,
			4,
			8,
			-1,
			1,
			2,
			8,
			4,
			8,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			-1,
			.5,
			.5
		][e], o = typeof t == "number" ? t : t.reduce((r, a) => r * a, 1);
		return n > 0 ? Math.ceil(o * n) : void 0;
	}, Ge = (e) => {
		switch (e) {
			case "float16": return typeof Float16Array < "u" ? Float16Array : Uint16Array;
			case "float32": return Float32Array;
			case "uint8": return Uint8Array;
			case "int8": return Int8Array;
			case "uint16": return Uint16Array;
			case "int16": return Int16Array;
			case "int32": return Int32Array;
			case "bool": return Uint8Array;
			case "float64": return Float64Array;
			case "uint32": return Uint32Array;
			case "int64": return BigInt64Array;
			case "uint64": return BigUint64Array;
			default: throw new Error(`unsupported type: ${e}`);
		}
	}, je = (e) => {
		switch (e) {
			case "verbose": return 0;
			case "info": return 1;
			case "warning": return 2;
			case "error": return 3;
			case "fatal": return 4;
			default: throw new Error(`unsupported logging level: ${e}`);
		}
	}, ie = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", ue = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint64" || e === "int8" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", $e = (e) => {
		switch (e) {
			case "none": return 0;
			case "cpu": return 1;
			case "cpu-pinned": return 2;
			case "texture": return 3;
			case "gpu-buffer": return 4;
			case "ml-tensor": return 5;
			default: throw new Error(`unsupported data location: ${e}`);
		}
	};
});
var ee;
var ye = C(() => {
	"use strict";
	ne();
	ee = async (e) => {
		if (typeof e == "string") if (j) try {
			let { readFile: t } = de("node:fs/promises");
			return new Uint8Array(await t(e));
		} catch (t) {
			if (t.code === "ERR_FS_FILE_TOO_LARGE") {
				let { createReadStream: n } = de("node:fs"), o = n(e), r = [];
				for await (let a of o) r.push(a);
				return new Uint8Array(Buffer.concat(r));
			}
			throw t;
		}
		else {
			let t = await fetch(e);
			if (!t.ok) throw new Error(`failed to load external data file: ${e}`);
			let n = t.headers.get("Content-Length"), o = n ? parseInt(n, 10) : 0;
			if (o < 1073741824) return new Uint8Array(await t.arrayBuffer());
			{
				if (!t.body) throw new Error(`failed to load external data file: ${e}, no response body.`);
				let r = t.body.getReader(), a;
				try {
					a = new ArrayBuffer(o);
				} catch (i) {
					if (i instanceof RangeError) {
						let u = Math.ceil(o / 65536);
						a = new WebAssembly.Memory({
							initial: u,
							maximum: u
						}).buffer;
					} else throw i;
				}
				let s = 0;
				for (;;) {
					let { done: i, value: u } = await r.read();
					if (i) break;
					let l = u.byteLength;
					new Uint8Array(a, s, l).set(u), s += l;
				}
				return new Uint8Array(a, 0, o);
			}
		}
		else return e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : e instanceof Uint8Array ? e : new Uint8Array(e);
	};
});
var Ft;
var Je;
var Ye;
var Z;
var Rt;
var Ve;
var Ee;
var Ze;
var Xe;
var qe;
var Ke;
var Qe;
var et = C(() => {
	"use strict";
	Fe();
	Ne();
	ge();
	V();
	se();
	ye();
	Ft = (e, t) => {
		E()._OrtInit(e, t) !== 0 && g("Can't initialize onnxruntime.");
	}, Je = async (e) => {
		Ft(e.wasm.numThreads, je(e.logLevel));
	}, Ye = async (e, t) => {
		E().asyncInit?.();
		let n = e.webgpu.adapter;
		if (t === "webgpu") {
			if (typeof navigator > "u" || !navigator.gpu) throw new Error("WebGPU is not supported in current environment");
			if (n) {
				if (typeof n.limits != "object" || typeof n.features != "object" || typeof n.requestDevice != "function") throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.");
			} else {
				let o = e.webgpu.powerPreference;
				if (o !== void 0 && o !== "low-power" && o !== "high-performance") throw new Error(`Invalid powerPreference setting: "${o}"`);
				let r = e.webgpu.forceFallbackAdapter;
				if (r !== void 0 && typeof r != "boolean") throw new Error(`Invalid forceFallbackAdapter setting: "${r}"`);
				if (n = await navigator.gpu.requestAdapter({
					powerPreference: o,
					forceFallbackAdapter: r
				}), !n) throw new Error("Failed to get GPU adapter. You may need to enable flag \"--enable-unsafe-webgpu\" if you are using Chrome.");
			}
		}
		if (t === "webnn" && (typeof navigator > "u" || !navigator.ml)) throw new Error("WebNN is not supported in current environment");
	}, Z = /* @__PURE__ */ new Map(), Rt = (e) => {
		let t = E(), n = t.stackSave();
		try {
			let o = t.PTR_SIZE, r = t.stackAlloc(2 * o);
			t._OrtGetInputOutputCount(e, r, r + o) !== 0 && g("Can't get session input/output count.");
			let s = o === 4 ? "i32" : "i64";
			return [Number(t.getValue(r, s)), Number(t.getValue(r + o, s))];
		} finally {
			t.stackRestore(n);
		}
	}, Ve = (e, t) => {
		let n = E(), o = n.stackSave(), r = 0;
		try {
			let a = n.PTR_SIZE, s = n.stackAlloc(2 * a);
			n._OrtGetInputOutputMetadata(e, t, s, s + a) !== 0 && g("Can't get session input/output metadata.");
			let u = Number(n.getValue(s, "*"));
			r = Number(n.getValue(s + a, "*"));
			let l = n.HEAP32[r / 4];
			if (l === 0) return [u, 0];
			let w = n.HEAPU32[r / 4 + 1], f = [];
			for (let c = 0; c < w; c++) {
				let p = Number(n.getValue(r + 8 + c * a, "*"));
				f.push(p !== 0 ? n.UTF8ToString(p) : Number(n.getValue(r + 8 + (c + w) * a, "*")));
			}
			return [
				u,
				l,
				f
			];
		} finally {
			n.stackRestore(o), r !== 0 && n._OrtFree(r);
		}
	}, Ee = (e) => {
		let t = E(), n = t._malloc(e.byteLength);
		if (n === 0) throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);
		return t.HEAPU8.set(e, n), [n, e.byteLength];
	}, Ze = async (e, t) => {
		let n, o, r = E();
		Array.isArray(e) ? [n, o] = e : e.buffer === r.HEAPU8.buffer ? [n, o] = [e.byteOffset, e.byteLength] : [n, o] = Ee(e);
		let a = 0, s = 0, u = [], l = [], w = [];
		try {
			if ([s, u] = await Re(t), t?.externalData && r.mountExternalData) {
				let y = [];
				for (let O of t.externalData) {
					let _ = typeof O == "string" ? O : O.path, U = typeof O == "string" ? O : O.data;
					y.push(ee(U).then((L) => {
						r.mountExternalData(_, L);
					}));
				}
				await Promise.all(y);
			}
			for (let y of t?.executionProviders ?? []) if ((typeof y == "string" ? y : y.name) === "webnn") {
				if (r.shouldTransferToMLTensor = !1, typeof y != "string") {
					let _ = y, U = _?.context, L = _?.gpuDevice, X = _?.deviceType, z = _?.powerPreference;
					U ? r.currentContext = U : L ? r.currentContext = await r.webnnCreateMLContext(L) : r.currentContext = await r.webnnCreateMLContext({
						deviceType: X,
						powerPreference: z
					});
				} else r.currentContext = await r.webnnCreateMLContext();
				break;
			}
			a = await r._OrtCreateSession(n, o, s), r.webgpuOnCreateSession?.(a), a === 0 && g("Can't create a session."), r.jsepOnCreateSession?.(), r.currentContext && (r.webnnRegisterMLContext(a, r.currentContext), r.currentContext = void 0, r.shouldTransferToMLTensor = !0);
			let [f, c] = Rt(a), p = !!t?.enableGraphCapture, S = [], h = [], P = [], m = [];
			for (let y = 0; y < f; y++) {
				let [O, _, U] = Ve(a, y);
				O === 0 && g("Can't get an input name."), l.push(O);
				let L = r.UTF8ToString(O);
				S.push(L), P.push(_ === 0 ? {
					name: L,
					isTensor: !1
				} : {
					name: L,
					isTensor: !0,
					type: ae(_),
					shape: U
				});
			}
			for (let y = 0; y < c; y++) {
				let [O, _, U] = Ve(a, y + f);
				O === 0 && g("Can't get an output name."), w.push(O);
				let L = r.UTF8ToString(O);
				h.push(L), m.push(_ === 0 ? {
					name: L,
					isTensor: !1
				} : {
					name: L,
					isTensor: !0,
					type: ae(_),
					shape: U
				});
			}
			return Z.set(a, [
				a,
				l,
				w,
				null,
				p,
				!1
			]), [
				a,
				S,
				h,
				P,
				m
			];
		} catch (f) {
			throw l.forEach((c) => r._OrtFree(c)), w.forEach((c) => r._OrtFree(c)), a !== 0 && r._OrtReleaseSession(a) !== 0 && g("Can't release session."), f;
		} finally {
			r._free(n), s !== 0 && r._OrtReleaseSessionOptions(s) !== 0 && g("Can't release session options."), u.forEach((f) => r._free(f)), r.unmountExternalData?.();
		}
	}, Xe = (e) => {
		let t = E(), n = Z.get(e);
		if (!n) throw new Error(`cannot release session. invalid session id: ${e}`);
		let [o, r, a, s, i] = n;
		s && (i && t._OrtClearBoundOutputs(s.handle) !== 0 && g("Can't clear bound outputs."), t._OrtReleaseBinding(s.handle) !== 0 && g("Can't release IO binding.")), t.jsepOnReleaseSession?.(e), t.webnnOnReleaseSession?.(e), t.webgpuOnReleaseSession?.(e), r.forEach((u) => t._OrtFree(u)), a.forEach((u) => t._OrtFree(u)), t._OrtReleaseSession(o) !== 0 && g("Can't release session."), Z.delete(e);
	}, qe = async (e, t, n, o, r, a, s = !1) => {
		if (!e) {
			t.push(0);
			return;
		}
		let i = E(), u = i.PTR_SIZE, l = e[0], w = e[1], f = e[3], c = f, p, S;
		if (l === "string" && (f === "gpu-buffer" || f === "ml-tensor")) throw new Error("String tensor is not supported on GPU.");
		if (s && f !== "gpu-buffer") throw new Error(`External buffer must be provided for input/output index ${a} when enableGraphCapture is true.`);
		if (f === "gpu-buffer") {
			let m = e[2].gpuBuffer;
			S = Y(J(l), w);
			{
				let b = i.jsepRegisterBuffer;
				if (!b) throw new Error("Tensor location \"gpu-buffer\" is not supported without using WebGPU.");
				p = b(o, a, m, S);
			}
		} else if (f === "ml-tensor") {
			let m = e[2].mlTensor;
			S = Y(J(l), w);
			let b = i.webnnRegisterMLTensor;
			if (!b) throw new Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
			p = b(o, m, J(l), w);
		} else {
			let m = e[2];
			if (Array.isArray(m)) {
				S = u * m.length, p = i._malloc(S), n.push(p);
				for (let b = 0; b < m.length; b++) {
					if (typeof m[b] != "string") throw new TypeError(`tensor data at index ${b} is not a string`);
					i.setValue(p + b * u, A(m[b], n), "*");
				}
			} else {
				let b = i.webnnIsGraphInput, M = i.webnnIsGraphOutput;
				if (l !== "string" && b && M) {
					let y = i.UTF8ToString(r);
					if (b(o, y) || M(o, y)) {
						let O = J(l);
						S = Y(O, w), c = "ml-tensor";
						let _ = i.webnnCreateTemporaryTensor, U = i.webnnUploadTensor;
						if (!_ || !U) throw new Error("Tensor location \"ml-tensor\" is not supported without using WebNN.");
						let L = await _(o, O, w);
						U(L, new Uint8Array(m.buffer, m.byteOffset, m.byteLength)), p = L;
					} else S = m.byteLength, p = i._malloc(S), n.push(p), i.HEAPU8.set(new Uint8Array(m.buffer, m.byteOffset, S), p);
				} else S = m.byteLength, p = i._malloc(S), n.push(p), i.HEAPU8.set(new Uint8Array(m.buffer, m.byteOffset, S), p);
			}
		}
		let h = i.stackSave(), P = i.stackAlloc(4 * w.length);
		try {
			w.forEach((b, M) => i.setValue(P + M * u, b, u === 4 ? "i32" : "i64"));
			let m = i._OrtCreateTensor(J(l), p, S, P, w.length, $e(c));
			m === 0 && g(`Can't create tensor for input/output. session=${o}, index=${a}.`), t.push(m);
		} finally {
			i.stackRestore(h);
		}
	}, Ke = async (e, t, n, o, r, a) => {
		let s = E(), i = s.PTR_SIZE, u = Z.get(e);
		if (!u) throw new Error(`cannot run inference. invalid session id: ${e}`);
		let l = u[0], w = u[1], f = u[2], c = u[3], p = u[4];
		u[5];
		let h = t.length, P = o.length, m = 0, b = [], M = [], y = [], O = [], _ = [], U = s.stackSave(), L = s.stackAlloc(h * i), X = s.stackAlloc(h * i), z = s.stackAlloc(P * i), Te = s.stackAlloc(P * i);
		try {
			[m, b] = ke(a), TRACE_EVENT_BEGIN("wasm prepareInputOutputTensor");
			for (let d = 0; d < h; d++) await qe(n[d], M, O, e, w[t[d]], t[d], p);
			for (let d = 0; d < P; d++) await qe(r[d], y, O, e, f[o[d]], h + o[d], p);
			TRACE_EVENT_END("wasm prepareInputOutputTensor");
			for (let d = 0; d < h; d++) s.setValue(L + d * i, M[d], "*"), s.setValue(X + d * i, w[t[d]], "*");
			for (let d = 0; d < P; d++) s.setValue(z + d * i, y[d], "*"), s.setValue(Te + d * i, f[o[d]], "*");
			s.jsepOnRunStart?.(l), s.webnnOnRunStart?.(l);
			let x;
			x = await s._OrtRun(l, X, L, h, Te, P, z, m), x !== 0 && g("failed to call OrtRun().");
			let F = [], Le = [];
			TRACE_EVENT_BEGIN("wasm ProcessOutputTensor");
			for (let d = 0; d < P; d++) {
				let W = Number(s.getValue(z + d * i, "*"));
				if (W === y[d] || _.includes(y[d])) {
					F.push(r[d]), W !== y[d] && s._OrtReleaseTensor(W) !== 0 && g("Can't release tensor.");
					continue;
				}
				let Be = s.stackSave(), k = s.stackAlloc(4 * i), H = !1, T, D = 0;
				try {
					s._OrtGetTensorData(W, k, k + i, k + 2 * i, k + 3 * i) !== 0 && g(`Can't access output tensor data on index ${d}.`);
					let le = i === 4 ? "i32" : "i64", te = Number(s.getValue(k, le));
					D = s.getValue(k + i, "*");
					let _e = s.getValue(k + i * 2, "*"), yt = Number(s.getValue(k + i * 3, le)), R = [];
					for (let B = 0; B < yt; B++) R.push(Number(s.getValue(_e + B * i, le)));
					s._OrtFree(_e) !== 0 && g("Can't free memory for tensor dims.");
					let N = R.reduce((B, I) => B * I, 1);
					T = ae(te);
					let K = c?.outputPreferredLocations[o[d]];
					if (T === "string") {
						if (K === "gpu-buffer" || K === "ml-tensor") throw new Error("String tensor is not supported on GPU.");
						let B = [];
						for (let I = 0; I < N; I++) {
							let G = s.getValue(D + I * i, "*"), re = s.getValue(D + (I + 1) * i, "*"), Pe = I === N - 1 ? void 0 : re - G;
							B.push(s.UTF8ToString(G, Pe));
						}
						F.push([
							T,
							R,
							B,
							"cpu"
						]);
					} else if (K === "gpu-buffer" && N > 0) {
						let B = s.jsepGetBuffer;
						if (!B) throw new Error("preferredLocation \"gpu-buffer\" is not supported without using WebGPU.");
						let I = B(D), G = Y(te, N);
						if (G === void 0 || !ie(T)) throw new Error(`Unsupported data type: ${T}`);
						H = !0, F.push([
							T,
							R,
							{
								gpuBuffer: I,
								download: s.jsepCreateDownloader(I, G, T),
								dispose: () => {
									s._OrtReleaseTensor(W) !== 0 && g("Can't release tensor.");
								}
							},
							"gpu-buffer"
						]);
					} else if (K === "ml-tensor" && N > 0) {
						let B = s.webnnEnsureTensor, I = s.webnnIsGraphInputOutputTypeSupported;
						if (!B || !I) throw new Error("preferredLocation \"ml-tensor\" is not supported without using WebNN.");
						if (Y(te, N) === void 0 || !ue(T)) throw new Error(`Unsupported data type: ${T}`);
						if (!I(e, T, !1)) throw new Error(`preferredLocation "ml-tensor" for ${T} output is not supported by current WebNN Context.`);
						let re = await B(e, D, te, R, !1);
						H = !0, F.push([
							T,
							R,
							{
								mlTensor: re,
								download: s.webnnCreateMLTensorDownloader(D, T),
								dispose: () => {
									s.webnnReleaseTensorId(D), s._OrtReleaseTensor(W);
								}
							},
							"ml-tensor"
						]);
					} else if (K === "ml-tensor-cpu-output" && N > 0) {
						let B = s.webnnCreateMLTensorDownloader(D, T)(), I = F.length;
						H = !0, Le.push((async () => {
							let G = [I, await B];
							return s.webnnReleaseTensorId(D), s._OrtReleaseTensor(W), G;
						})()), F.push([
							T,
							R,
							[],
							"cpu"
						]);
					} else {
						let I = new (Ge(T))(N);
						new Uint8Array(I.buffer, I.byteOffset, I.byteLength).set(s.HEAPU8.subarray(D, D + I.byteLength)), F.push([
							T,
							R,
							I,
							"cpu"
						]);
					}
				} finally {
					s.stackRestore(Be), T === "string" && D && s._free(D), H || s._OrtReleaseTensor(W);
				}
			}
			c && !p && (s._OrtClearBoundOutputs(c.handle) !== 0 && g("Can't clear bound outputs."), Z.set(e, [
				l,
				w,
				f,
				c,
				p,
				!1
			]));
			for (let [d, W] of await Promise.all(Le)) F[d][2] = W;
			return TRACE_EVENT_END("wasm ProcessOutputTensor"), F;
		} finally {
			s.webnnOnRunEnd?.(l), s.stackRestore(U), M.forEach((x) => s._OrtReleaseTensor(x)), y.forEach((x) => s._OrtReleaseTensor(x)), O.forEach((x) => s._free(x)), m !== 0 && s._OrtReleaseRunOptions(m), b.forEach((x) => s._free(x));
		}
	}, Qe = (e) => {
		let t = E(), n = Z.get(e);
		if (!n) throw new Error("invalid session id");
		let o = n[0], r = t._OrtEndProfiling(o);
		r === 0 && g("Can't get an profile file name."), t._OrtFree(r);
	};
});
var Se;
var tt;
var rt;
var nt;
var ot;
var st;
var at;
var it;
var ut;
var ct;
var Oe = C(() => {
	"use strict";
	et();
	V();
	me();
	Se = !1, tt = !1, rt = !1, nt = async () => {
		if (!tt) {
			if (Se) throw new Error("multiple calls to 'initWasm()' detected.");
			if (rt) throw new Error("previous call to 'initWasm()' failed.");
			Se = !0;
			try {
				await We(env.wasm), await Je(env), tt = !0;
			} catch (e) {
				throw rt = !0, e;
			} finally {
				Se = !1;
			}
		}
	}, ot = async (e) => {
		await Ye(env, e);
	}, st = async (e) => Ee(e), at = async (e, t) => Ze(e, t), it = async (e) => {
		Xe(e);
	}, ut = async (e, t, n, o, r, a) => Ke(e, t, n, o, r, a), ct = async (e) => {
		Qe(e);
	};
});
var pt;
var Gt;
var ce;
var dt = C(() => {
	"use strict";
	Oe();
	ge();
	ne();
	ye();
	pt = (e, t) => {
		switch (e.location) {
			case "cpu": return [
				e.type,
				e.dims,
				e.data,
				"cpu"
			];
			case "gpu-buffer": return [
				e.type,
				e.dims,
				{ gpuBuffer: e.gpuBuffer },
				"gpu-buffer"
			];
			case "ml-tensor": return [
				e.type,
				e.dims,
				{ mlTensor: e.mlTensor },
				"ml-tensor"
			];
			default: throw new Error(`invalid data location: ${e.location} for ${t()}`);
		}
	}, Gt = (e) => {
		switch (e[3]) {
			case "cpu": return new Tensor(e[0], e[2], e[1]);
			case "gpu-buffer": {
				let t = e[0];
				if (!ie(t)) throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);
				let { gpuBuffer: n, download: o, dispose: r } = e[2];
				return Tensor.fromGpuBuffer(n, {
					dataType: t,
					dims: e[1],
					download: o,
					dispose: r
				});
			}
			case "ml-tensor": {
				let t = e[0];
				if (!ue(t)) throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);
				let { mlTensor: n, download: o, dispose: r } = e[2];
				return Tensor.fromMLTensor(n, {
					dataType: t,
					dims: e[1],
					download: o,
					dispose: r
				});
			}
			default: throw new Error(`invalid data location: ${e[3]}`);
		}
	}, ce = class {
		async fetchModelAndCopyToWasmMemory(t) {
			return st(await ee(t));
		}
		async loadModel(t, n) {
			TRACE_FUNC_BEGIN();
			let o;
			typeof t == "string" ? j ? o = await ee(t) : o = await this.fetchModelAndCopyToWasmMemory(t) : o = t, [this.sessionId, this.inputNames, this.outputNames, this.inputMetadata, this.outputMetadata] = await at(o, n), TRACE_FUNC_END();
		}
		async dispose() {
			return it(this.sessionId);
		}
		async run(t, n, o) {
			TRACE_FUNC_BEGIN();
			let r = [], a = [];
			Object.entries(t).forEach((c) => {
				let p = c[0], S = c[1], h = this.inputNames.indexOf(p);
				if (h === -1) throw new Error(`invalid input '${p}'`);
				r.push(S), a.push(h);
			});
			let s = [], i = [];
			Object.entries(n).forEach((c) => {
				let p = c[0], S = c[1], h = this.outputNames.indexOf(p);
				if (h === -1) throw new Error(`invalid output '${p}'`);
				s.push(S), i.push(h);
			});
			let u = r.map((c, p) => pt(c, () => `input "${this.inputNames[a[p]]}"`)), l = s.map((c, p) => c ? pt(c, () => `output "${this.outputNames[i[p]]}"`) : null), w = await ut(this.sessionId, a, u, i, l, o), f = {};
			for (let c = 0; c < w.length; c++) f[this.outputNames[i[c]]] = s[c] ?? Gt(w[c]);
			return TRACE_FUNC_END(), f;
		}
		startProfiling() {}
		endProfiling() {
			ct(this.sessionId);
		}
	};
});
var bt = {};
Ot(bt, {
	OnnxruntimeWebAssemblyBackend: () => fe,
	initializeFlags: () => mt,
	wasmBackend: () => jt
});
var mt;
var fe;
var jt;
var wt = C(() => {
	"use strict";
	Oe();
	dt();
	mt = () => {
		(typeof env.wasm.initTimeout != "number" || env.wasm.initTimeout < 0) && (env.wasm.initTimeout = 0);
		let e = env.wasm.simd;
		if (typeof e != "boolean" && e !== void 0 && e !== "fixed" && e !== "relaxed" && (console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`), env.wasm.simd = !1), typeof env.wasm.proxy != "boolean" && (env.wasm.proxy = !1), typeof env.wasm.trace != "boolean" && (env.wasm.trace = !1), typeof env.wasm.numThreads != "number" || !Number.isInteger(env.wasm.numThreads) || env.wasm.numThreads <= 0) if (typeof self < "u" && !self.crossOriginIsolated) env.wasm.numThreads = 1;
		else {
			let t = typeof navigator > "u" ? de("node:os").cpus().length : navigator.hardwareConcurrency;
			env.wasm.numThreads = Math.min(4, Math.ceil((t || 1) / 2));
		}
	}, fe = class {
		async init(t) {
			mt(), await nt(), await ot(t);
		}
		async createInferenceSessionHandler(t, n) {
			let o = new ce();
			return await o.loadModel(t, n), o;
		}
	}, jt = new fe();
});
var De = "1.30.0";
{
	let e = (wt(), Tt(bt)).wasmBackend;
	registerBackend("cpu", e, 10), registerBackend("wasm", e, 10);
}
Object.defineProperty(env.versions, "web", {
	value: De,
	enumerable: !0
});
//#endregion
//#region ../narrative-nano/src/model/BiaffinePASHead.ts
var JAPANESE_PAS_CASES = [
	"ガ",
	"ガ２",
	"ヲ",
	"ニ",
	"ト",
	"デ",
	"カラ",
	"ヨリ",
	"ヘ",
	"マデ"
];
var BiaffinePASHead = class {
	config;
	weights;
	constructor(config, weights) {
		this.config = {
			hiddenDim: config?.hiddenDim ?? 256,
			numCases: config?.numCases ?? JAPANESE_PAS_CASES.length,
			cases: config?.cases ?? JAPANESE_PAS_CASES
		};
		const d = this.config.hiddenDim;
		const c = this.config.numCases;
		this.weights = {
			wPred: weights?.wPred ?? new Float32Array(d * d),
			wArg: weights?.wArg ?? new Float32Array(d * d),
			uCases: weights?.uCases ?? new Float32Array(c * d * d)
		};
		if (!weights) this.initDefaultWeights();
	}
	/**
	* Initialize weights using Xavier uniform distribution
	*/
	initDefaultWeights() {
		const d = this.config.hiddenDim;
		const c = this.config.numCases;
		const limitW = Math.sqrt(6 / (d + d));
		for (let i = 0; i < d * d; i++) {
			this.weights.wPred[i] = (Math.random() * 2 - 1) * limitW;
			this.weights.wArg[i] = (Math.random() * 2 - 1) * limitW;
		}
		const limitU = Math.sqrt(6 / (d + d));
		for (let i = 0; i < c * d * d; i++) this.weights.uCases[i] = (Math.random() * 2 - 1) * limitU;
	}
	/**
	* Set explicitly trained or exported weights
	*/
	setWeights(weights) {
		if (weights.wPred) this.weights.wPred = weights.wPred;
		if (weights.wArg) this.weights.wArg = weights.wArg;
		if (weights.uCases) this.weights.uCases = weights.uCases;
	}
	/**
	* Get current weight parameters
	*/
	getWeights() {
		return this.weights;
	}
	/**
	* Compute dynamic bilinear inner-product PAS score matrix
	* Input H: [L x hiddenDim] or flat Float32Array of length (L * hiddenDim)
	* Output: 3D score tensor [C, L, L] where C=10 (cases), L=seqLen
	*/
	forward(hiddenStates, seqLen, options) {
		const d = this.config.hiddenDim;
		const c = this.config.numCases;
		let L;
		let hMatrix;
		if (hiddenStates instanceof Float32Array) {
			L = seqLen ?? Math.floor(hiddenStates.length / d);
			hMatrix = hiddenStates;
		} else {
			L = hiddenStates.length;
			hMatrix = new Float32Array(L * d);
			for (let i = 0; i < L; i++) for (let j = 0; j < d; j++) hMatrix[i * d + j] = hiddenStates[i][j] ?? 0;
		}
		const hPred = new Float32Array(L * d);
		const hArg = new Float32Array(L * d);
		const wPred = this.weights.wPred;
		const wArg = this.weights.wArg;
		const uCases = this.weights.uCases;
		const predIndices = options?.predicateIndices;
		for (let i = 0; i < L; i++) {
			const iOff = i * d;
			const computePred = !predIndices || predIndices.includes(i);
			for (let k = 0; k < d; k++) {
				const hVal = hMatrix[iOff + k];
				if (hVal === 0) continue;
				const kOff = k * d;
				if (computePred) for (let col = 0; col < d; col++) {
					hPred[iOff + col] += hVal * wPred[kOff + col];
					hArg[iOff + col] += hVal * wArg[kOff + col];
				}
				else for (let col = 0; col < d; col++) hArg[iOff + col] += hVal * wArg[kOff + col];
			}
		}
		const scores = new Array(c);
		for (let caseIdx = 0; caseIdx < c; caseIdx++) {
			const mat = new Array(L);
			for (let i = 0; i < L; i++) mat[i] = new Array(L).fill(0);
			scores[caseIdx] = mat;
		}
		const temp = new Float32Array(d);
		const jumps = options?.semanticJumps ?? options?.kasaneTelemetry?.semanticJumps ?? [];
		const hasTelemetry = Boolean(options?.semanticJumps || options?.kasaneTelemetry);
		const gamma = options?.gamma ?? .8;
		const delta = options?.delta ?? .6;
		const polyphony = options?.kasaneTelemetry?.texture?.polyphony ?? 0;
		const applyPolyPenalty = hasTelemetry && polyphony >= 65;
		const polyPenaltyVal = applyPolyPenalty ? .35 * Math.min(1, (polyphony - 65) / 35) : 0;
		const targetPreds = predIndices ?? Array.from({ length: L }, (_, idx) => idx);
		for (let caseIdx = 0; caseIdx < c; caseIdx++) {
			const uOffset = caseIdx * d * d;
			const caseName = this.config.cases[caseIdx];
			const caseScores = scores[caseIdx];
			for (let p = 0; p < targetPreds.length; p++) {
				const i = targetPreds[p];
				if (i < 0 || i >= L) continue;
				const iOff = i * d;
				const rowScores = caseScores[i];
				temp.fill(0);
				for (let row = 0; row < d; row++) {
					const hp = hPred[iOff + row];
					if (hp === 0) continue;
					const uRowOff = uOffset + row * d;
					for (let col = 0; col < d; col++) temp[col] += hp * uCases[uRowOff + col];
				}
				for (let j = 0; j < L; j++) {
					const jOff = j * d;
					let score = 0;
					for (let col = 0; col < d; col++) score += temp[col] * hArg[jOff + col];
					if (applyPolyPenalty && Math.abs(i - j) > 15) score -= polyPenaltyVal;
					rowScores[j] = score;
				}
			}
			if (hasTelemetry && jumps.length > 0) for (let s = 0; s < jumps.length; s++) {
				const span = jumps[s];
				const i = span.verbTokenIdx;
				const j = span.nounTokenIdx;
				if (i >= 0 && i < L && j >= 0 && j < L) {
					if (span.caseMarker === 1 && (caseIdx === 0 || caseName === "ガ" || caseName === "ガ２") || span.caseMarker === 2 && (caseIdx === 1 || caseIdx === 2 || caseName === "ヲ") || span.caseMarker === 3 && (caseIdx === 2 || caseIdx === 3 || caseName === "ニ")) {
						if (span.jumpDegree < 40) {
							caseScores[i][j] += gamma;
							if (applyPolyPenalty && Math.abs(i - j) > 15) caseScores[i][j] += polyPenaltyVal;
						} else if (span.jumpDegree >= 80) caseScores[i][j] -= delta * (span.jumpDegree / 100);
					}
				}
			}
		}
		return scores;
	}
	/**
	* Parse flat Float32Array output buffer from Wasm SIMD or ONNX Runtime execution
	* Shape: [numCases x seqLen x seqLen]
	*/
	parseRawTensor(flatBuffer, seqLen, numCases) {
		const C = numCases ?? this.config.numCases;
		const L = seqLen;
		const scores = Array.from({ length: C }, () => Array.from({ length: L }, () => new Array(L).fill(0)));
		for (let caseIdx = 0; caseIdx < C; caseIdx++) for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) {
			const flatIdx = caseIdx * L * L + i * L + j;
			scores[caseIdx][i][j] = flatBuffer[flatIdx] ?? 0;
		}
		return scores;
	}
	/**
	* Score normalization for zero pronouns (主語省略) and subject-predicate distortion candidates.
	* Normalizes scores along argument dimension j using temperature-scaled softmax/sigmoid,
	* handles score sinking for unknown words, and computes zero-pronoun implicit argument probability.
	*/
	normalizeScores(rawScores, seqLen, options) {
		const temp = options?.temperature ?? 1;
		const applySoftmax = options?.applySoftmax ?? true;
		const distortionPenalty = options?.distortionPenalty ?? .1;
		let scores;
		if (rawScores instanceof Float32Array) {
			const L = seqLen ?? Math.floor(Math.sqrt(rawScores.length / this.config.numCases));
			scores = this.parseRawTensor(rawScores, L);
		} else scores = rawScores;
		const C = scores.length;
		const L = scores[0]?.length ?? 0;
		const normalizedScores = Array.from({ length: C }, () => Array.from({ length: L }, () => new Array(L).fill(0)));
		const zeroPronounScores = Array.from({ length: C }, () => new Array(L).fill(0));
		for (let c = 0; c < C; c++) for (let i = 0; i < L; i++) {
			const scaledRow = scores[c][i].map((s) => s / Math.max(temp, 1e-5));
			const isSubjectCase = this.config.cases[c] === "ガ" || this.config.cases[c] === "ガ２";
			const adjustedRow = scaledRow.map((s, j) => {
				let score = s;
				const dist = Math.abs(i - j);
				if (isSubjectCase && dist > 32) score -= distortionPenalty * (dist - 32);
				return score;
			});
			if (applySoftmax) {
				const maxVal = Math.max(...adjustedRow);
				const exps = adjustedRow.map((s) => Math.exp(s - maxVal));
				const sumExp = exps.reduce((a, b) => a + b, 0);
				for (let j = 0; j < L; j++) normalizedScores[c][i][j] = exps[j] / Math.max(sumExp, 1e-9);
				const maxExplicitScore = Math.max(...normalizedScores[c][i]);
				zeroPronounScores[c][i] = Math.max(0, 1 - maxExplicitScore);
			} else {
				for (let j = 0; j < L; j++) {
					const sig = 1 / (1 + Math.exp(-adjustedRow[j]));
					normalizedScores[c][i][j] = sig;
				}
				const maxExplicitScore = Math.max(...normalizedScores[c][i]);
				zeroPronounScores[c][i] = Math.max(0, 1 - maxExplicitScore);
			}
		}
		return {
			normalizedScores,
			zeroPronounScores
		};
	}
	/**
	* Utility for extracting predicate-argument structure relations and text spans
	*/
	extractRelations(inputScores, options) {
		const seqText = options?.sequenceText;
		const threshold = options?.threshold ?? .15;
		const zeroTh = options?.zeroPronounThreshold ?? .3;
		const targetPreds = options?.predicateIndices;
		const { normalizedScores, zeroPronounScores } = this.normalizeScores(inputScores, seqText ? seqText.length : void 0, options);
		const C = normalizedScores.length;
		const L = normalizedScores[0]?.length ?? 0;
		const results = [];
		const predIndices = targetPreds ?? Array.from({ length: L }, (_, i) => i);
		for (const i of predIndices) {
			if (i < 0 || i >= L) continue;
			const predText = seqText ? seqText.slice(i, Math.min(i + 4, L)) : void 0;
			const args = [];
			for (let c = 0; c < C; c++) {
				const caseName = this.config.cases[c] ?? `case_${c}`;
				const row = normalizedScores[c][i];
				let bestArgIdx = -1;
				let bestScore = -1;
				for (let j = 0; j < L; j++) if (row[j] > bestScore) {
					bestScore = row[j];
					bestArgIdx = j;
				}
				const isSubjectCase = caseName === "ガ" || caseName === "ガ２";
				const zpScore = zeroPronounScores[c][i];
				if (isSubjectCase && (bestScore < threshold || zpScore >= zeroTh)) args.push({
					caseName,
					argIndex: null,
					score: zpScore,
					isZeroPronoun: true
				});
				else if (bestScore >= threshold && bestArgIdx >= 0) {
					const argText = seqText ? seqText[bestArgIdx] : void 0;
					args.push({
						caseName,
						argIndex: bestArgIdx,
						argText,
						score: bestScore,
						isZeroPronoun: false
					});
				}
			}
			if (args.length > 0) results.push({
				predicateIndex: i,
				predicateText: predText,
				arguments: args
			});
		}
		return results;
	}
	/**
	* End-to-end forward scoring and relation extraction with optional Kasane telemetry
	*/
	predict(hiddenStates, options) {
		const rawScores = this.forward(hiddenStates, options?.sequenceText?.length, options);
		return this.extractRelations(rawScores, options);
	}
};
//#endregion
//#region ../narrative-nano/src/model/ZeroPronounResolver.ts
var ZeroPronounResolver = class {
	config;
	pasHead;
	constructor(pasHead, config) {
		this.pasHead = pasHead ?? new BiaffinePASHead();
		this.config = {
			maxSentenceWindow: config?.maxSentenceWindow ?? 3,
			distanceDecay: config?.distanceDecay ?? .75,
			confidenceThreshold: config?.confidenceThreshold ?? .3,
			resolutionThreshold: config?.resolutionThreshold ?? .25,
			mandatoryCases: config?.mandatoryCases ?? ["ガ"],
			roleWeights: {
				"ガ": 1,
				"ガ２": .95,
				"ハ": .9,
				"ヲ": .65,
				"ニ": .55,
				"ト": .45,
				"デ": .4,
				"カラ": .35,
				"ヘ": .35,
				"ヨリ": .3,
				"マデ": .3,
				...config?.roleWeights ?? {}
			}
		};
	}
	/**
	* Checks mandatory slot fulfillment for a predicate given explicit cases
	*/
	checkMandatorySlots(predicateText, filledCases, customMandatoryCases) {
		const missingSlots = (customMandatoryCases ?? this.config.mandatoryCases).filter((c) => !filledCases.includes(c));
		return {
			isComplete: missingSlots.length === 0,
			missingSlots
		};
	}
	/**
	* Normalizes score for an incomplete sentence with missing mandatory slots
	*/
	normalizeIncompleteSentenceScore(rawScore, missingSlotsCount, zeroPronounLikelihood) {
		if (missingSlotsCount === 0) return rawScore;
		const slotPenalty = .2 * missingSlotsCount;
		const zpPenalty = .3 * zeroPronounLikelihood;
		return rawScore * Math.max(.1, 1 - (slotPenalty + zpPenalty));
	}
	/**
	* Collect antecedent candidates from context within max 3 preceding sentences
	*/
	collectCandidatesFromContext(currentSentence, recentContext) {
		const window = this.config.maxSentenceWindow;
		const candidates = [];
		const seenIds = /* @__PURE__ */ new Set();
		for (const ent of currentSentence.entities) if (!seenIds.has(ent.id)) {
			seenIds.add(ent.id);
			candidates.push({
				...ent,
				sentenceDistance: 0
			});
		}
		const recentSentences = recentContext.filter((s) => s.index < currentSentence.index && currentSentence.index - s.index <= window).sort((a, b) => b.index - a.index);
		for (const sent of recentSentences) {
			const distance = currentSentence.index - sent.index;
			if (distance > window) continue;
			const isDialogueSentence = Boolean(sent.isDialogue || sent.speakerId || sent.text.trim().startsWith("「") || sent.text.trim().startsWith("『"));
			for (const ent of sent.entities) if (!seenIds.has(ent.id)) {
				seenIds.add(ent.id);
				const isSpeaker = Boolean(ent.isDialogueSpeaker || isDialogueSentence && distance === 1 && (!sent.speakerId || ent.id === sent.speakerId));
				candidates.push({
					...ent,
					sentenceDistance: distance,
					isDialogueSpeaker: isSpeaker || ent.isDialogueSpeaker
				});
			}
		}
		return candidates;
	}
	/**
	* Calculate score and anaphora likelihood for candidate entity
	*/
	scoreCandidate(candidate, omittedCase, pasScore = .5, options) {
		const staccato = options?.kasaneTelemetry?.texture?.staccato ?? 0;
		let distanceScore = Math.pow(this.config.distanceDecay, candidate.sentenceDistance);
		const roleKey = candidate.caseRole ?? "default";
		let syntacticProminence = this.config.roleWeights[roleKey] ?? .3;
		let salienceScore = candidate.salienceScore ?? 1;
		if (candidate.entityType === "character") salienceScore *= 1.2;
		let dialogueSpeakerAnchorBoost = 0;
		const isSubjectOmitted = omittedCase === "ガ" || omittedCase === "ガ２";
		if (staccato >= 60 && candidate.sentenceDistance === 1 && candidate.isDialogueSpeaker && isSubjectOmitted) {
			distanceScore = 1;
			syntacticProminence = Math.max(syntacticProminence, 1);
			dialogueSpeakerAnchorBoost = .25;
		}
		const totalScore = pasScore * .35 + distanceScore * .3 + syntacticProminence * .2 + Math.min(salienceScore, 2) * .15 + dialogueSpeakerAnchorBoost;
		return {
			pasScore,
			distanceScore,
			syntacticProminence,
			salienceScore,
			totalScore
		};
	}
	/**
	* Ranks candidates for an omitted case in a predicate using softmax likelihood normalization
	*/
	rankCandidates(omittedCase, predicateIndex, candidates, pasScoresForCandidates, options) {
		if (candidates.length === 0) return [];
		const scoredList = candidates.map((cand, idx) => {
			const pasVal = pasScoresForCandidates?.[idx] ?? .5;
			const breakdown = this.scoreCandidate(cand, omittedCase, pasVal, options);
			return {
				candidate: cand,
				breakdown,
				totalScore: breakdown.totalScore
			};
		});
		const maxScore = Math.max(...scoredList.map((s) => s.totalScore));
		const expScores = scoredList.map((s) => Math.exp((s.totalScore - maxScore) * 2));
		const sumExp = expScores.reduce((a, b) => a + b, 0);
		return scoredList.map((s, idx) => ({
			candidate: s.candidate,
			totalScore: s.totalScore,
			anaphoraLikelihood: expScores[idx] / Math.max(sumExp, 1e-9),
			breakdown: {
				pasScore: s.breakdown.pasScore,
				distanceScore: s.breakdown.distanceScore,
				syntacticProminence: s.breakdown.syntacticProminence,
				salienceScore: s.breakdown.salienceScore
			}
		})).sort((a, b) => b.totalScore - a.totalScore);
	}
	/**
	* Resolves zero pronouns for a given sentence and context using PAS head scores
	*/
	resolveZeroPronouns(currentSentence, recentContext, rawPasScores, options) {
		const candidates = this.collectCandidatesFromContext(currentSentence, recentContext);
		const results = [];
		let pasRelations = currentSentence.pasRelations;
		if (rawPasScores && (!pasRelations || pasRelations.length === 0)) pasRelations = this.pasHead.extractRelations(rawPasScores, {
			sequenceText: currentSentence.text,
			threshold: .15,
			zeroPronounThreshold: this.config.confidenceThreshold
		});
		if (!pasRelations || pasRelations.length === 0) {
			if (currentSentence.predicates) for (const pred of currentSentence.predicates) {
				const omittedCase = "ガ";
				const ranked = this.rankCandidates(omittedCase, pred.index, candidates, void 0, options);
				const best = ranked.length > 0 && ranked[0].anaphoraLikelihood >= this.config.resolutionThreshold ? ranked[0] : null;
				results.push({
					predicateIndex: pred.index,
					predicateText: pred.text,
					omittedCase,
					zeroPronounScore: .8,
					rankedCandidates: ranked,
					bestCandidate: best,
					isResolved: best !== null
				});
			}
			return results;
		}
		for (const rel of pasRelations) for (const arg of rel.arguments) if (arg.isZeroPronoun && (arg.caseName === "ガ" || arg.caseName === "ガ２")) {
			const omittedCase = arg.caseName;
			const ranked = this.rankCandidates(omittedCase, rel.predicateIndex, candidates, void 0, options);
			const best = ranked.length > 0 && ranked[0].anaphoraLikelihood >= this.config.resolutionThreshold ? ranked[0] : null;
			results.push({
				predicateIndex: rel.predicateIndex,
				predicateText: rel.predicateText,
				omittedCase,
				zeroPronounScore: arg.score,
				rankedCandidates: ranked,
				bestCandidate: best,
				isResolved: best !== null
			});
		}
		return results;
	}
	/**
	* Analyze an incomplete sentence for missing mandatory slots and zero pronoun resolution
	*/
	analyzeIncompleteSentence(currentSentence, recentContext, rawPasScores, rawSentenceScore = 1, options) {
		const resolutions = this.resolveZeroPronouns(currentSentence, recentContext, rawPasScores, options);
		const filledCases = [];
		if (currentSentence.pasRelations) {
			for (const rel of currentSentence.pasRelations) for (const arg of rel.arguments) if (!arg.isZeroPronoun && arg.argIndex !== null) filledCases.push(arg.caseName);
		}
		const { isComplete, missingSlots } = this.checkMandatorySlots(currentSentence.text, filledCases);
		const maxZpScore = resolutions.length > 0 ? Math.max(...resolutions.map((r) => r.zeroPronounScore)) : missingSlots.length > 0 ? .8 : 0;
		const isIncomplete = !isComplete || resolutions.length > 0;
		const normalizedSentenceScore = this.normalizeIncompleteSentenceScore(rawSentenceScore, missingSlots.length, maxZpScore);
		return {
			sentenceText: currentSentence.text,
			isIncomplete,
			missingMandatorySlots: missingSlots,
			rawSentenceScore,
			normalizedSentenceScore,
			zeroPronounLikelihood: maxZpScore,
			resolutions
		};
	}
};
//#endregion
//#region ../narrative-nano/src/linter/SyntacticLinterRules.ts
var DEFAULT_TARGET_PARTICLES$1 = [
	"が",
	"を",
	"に",
	"で",
	"の",
	"と",
	"から",
	"より",
	"へ",
	"まで",
	"は"
];
var SyntacticLinterRules = class SyntacticLinterRules {
	static DEFAULT_OPTIONS = {
		minParticleRepetitionCount: 3,
		targetParticles: [...DEFAULT_TARGET_PARTICLES$1],
		syntacticScoreThreshold: .6,
		enableSubjectPredicateCheck: true,
		enableParticleRepetitionCheck: true,
		enableDoubleNegationCheck: true,
		enableConsecutivePassiveCheck: true,
		kasaneTelemetry: void 0,
		maxDependencyDistance: 12
	};
	/**
	* Main analysis entry point: analyzes full document text and returns CodeMirror 6 Diagnostics.
	*/
	static analyze(text, options) {
		const opts = {
			...SyntacticLinterRules.DEFAULT_OPTIONS,
			...options
		};
		const diagnostics = [];
		const sentences = SyntacticLinterRules.splitSentences(text);
		for (const sent of sentences) {
			if (!sent.sentence.trim()) continue;
			if (opts.enableParticleRepetitionCheck) {
				const particleDiags = SyntacticLinterRules.detectParticleRepetition(sent.sentence, sent.from, opts);
				diagnostics.push(...particleDiags);
			}
			if (opts.enableSubjectPredicateCheck) {
				const spDiags = SyntacticLinterRules.detectSubjectPredicateMismatch(sent.sentence, sent.from, opts);
				diagnostics.push(...spDiags);
			}
			if (opts.enableDoubleNegationCheck) {
				const dnDiags = SyntacticLinterRules.detectDoubleNegation(sent.sentence, sent.from);
				diagnostics.push(...dnDiags);
			}
			if (opts.enableConsecutivePassiveCheck) {
				const cpDiags = SyntacticLinterRules.detectConsecutivePassive(sent.sentence, sent.from);
				diagnostics.push(...cpDiags);
			}
			if (opts.kasaneTelemetry) {
				const longDepDiags = SyntacticLinterRules.checkLongDistanceDependencies(sent.sentence, sent.from, void 0, opts.kasaneTelemetry, opts.maxDependencyDistance);
				diagnostics.push(...longDepDiags);
			}
		}
		return diagnostics;
	}
	/**
	* Computes comprehensive syntactic quality score (0.0 to 1.0) for a single sentence.
	*/
	static calculateSyntacticScore(sentence, options) {
		const opts = {
			...SyntacticLinterRules.DEFAULT_OPTIONS,
			...options
		};
		let score = 1;
		const clauses = SyntacticLinterRules.splitClauses(sentence);
		for (const particle of opts.targetParticles) {
			let maxCount = 0;
			for (const cl of clauses) {
				const cOccs = SyntacticLinterRules.findParticleOccurrences(cl.clause, particle).length;
				if (cOccs > maxCount) maxCount = cOccs;
			}
			const minCount = particle === "の" ? Math.max(opts.minParticleRepetitionCount, 4) : opts.minParticleRepetitionCount;
			if (maxCount >= minCount) {
				const excess = maxCount - minCount + 1;
				score -= .15 * excess;
			}
		}
		if (SyntacticLinterRules.hasSubjectPredicateMismatchPattern(sentence)) score -= .45;
		const doubleNegations = SyntacticLinterRules.detectDoubleNegation(sentence, 0);
		if (doubleNegations.length > 0) score -= .25 * doubleNegations.length;
		const consecutivePassives = SyntacticLinterRules.detectConsecutivePassive(sentence, 0);
		if (consecutivePassives.length > 0) score -= .2 * consecutivePassives.length;
		const clauseCount = (sentence.match(/[,、]/g) || []).length;
		if (sentence.length > 150 && clauseCount >= 6) score -= .1 * (clauseCount - 5);
		return Math.max(0, Math.min(1, score));
	}
	/**
	* Detects unnatural particle repetitions (>= 3 times) within a single sentence.
	*/
	static detectParticleRepetition(sentence, sentenceOffset, options) {
		const opts = {
			...SyntacticLinterRules.DEFAULT_OPTIONS,
			...options
		};
		const diagnostics = [];
		const isClassicalCadence = (opts.kasaneTelemetry?.texture?.cadence ?? opts.kasaneTelemetry?.dynamics?.cadence ?? 0) >= 30;
		const baseMinCount = opts.minParticleRepetitionCount;
		const effectiveMinCount = isClassicalCadence ? Math.ceil(baseMinCount * 1.5) : baseMinCount;
		const noThreshold = isClassicalCadence ? Math.ceil(4.5) : 3;
		for (const particle of opts.targetParticles) {
			if (particle === "の") {
				const clauseRegex = /[^、――──「」『』（）…：；\n]+(?:[、――──「」『』（）…：；\n]|$)/g;
				let cMatch;
				while ((cMatch = clauseRegex.exec(sentence)) !== null) {
					const clauseText = cMatch[0];
					const clauseStart = cMatch.index;
					const occs = SyntacticLinterRules.findParticleOccurrences(clauseText, "の");
					if (occs.length >= noThreshold) {
						let consecutiveChain = [occs[0]];
						for (let i = 1; i < occs.length; i++) {
							const prev = occs[i - 1].index;
							const curr = occs[i].index;
							const span = clauseText.slice(prev + 1, curr);
							if (/(?:[\u4E00-\u9FFF\u30A0-\u30FF\u3040-\u309F]+?)(?:が|を|は|に|で|へ|と|から|より|も)/.test(span) || /[\s\(\)「」]/.test(span)) {
								if (consecutiveChain.length >= noThreshold) {
									const severity = consecutiveChain.length >= 4 ? "warning" : "info";
									for (const occ of consecutiveChain) diagnostics.push({
										from: sentenceOffset + clauseStart + occ.index,
										to: sentenceOffset + clauseStart + occ.index + 1,
										severity,
										message: `同一名詞句内で助詞「の」が${consecutiveChain.length}回重複して使用されています。修飾関係を見直してください。`,
										source: "narrative-nano-linter:particle-repetition"
									});
								}
								consecutiveChain = [occs[i]];
							} else consecutiveChain.push(occs[i]);
						}
						if (consecutiveChain.length >= noThreshold) {
							const severity = consecutiveChain.length >= 4 ? "warning" : "info";
							for (const occ of consecutiveChain) diagnostics.push({
								from: sentenceOffset + clauseStart + occ.index,
								to: sentenceOffset + clauseStart + occ.index + 1,
								severity,
								message: `同一名詞句内で助詞「の」が${consecutiveChain.length}回重複して使用されています。修飾関係を見直してください。`,
								source: "narrative-nano-linter:particle-repetition"
							});
						}
					}
				}
				continue;
			}
			const clauses = SyntacticLinterRules.splitClauses(sentence);
			for (const clauseItem of clauses) {
				const occurrences = SyntacticLinterRules.findParticleOccurrences(clauseItem.clause, particle);
				if (occurrences.length >= effectiveMinCount) for (const occ of occurrences) diagnostics.push({
					from: sentenceOffset + clauseItem.start + occ.index,
					to: sentenceOffset + clauseItem.start + occ.index + particle.length,
					severity: "warning",
					message: `同一文内で助詞「${particle}」が${occurrences.length}回重複して使用されています。読者に単調・稚拙な印象を与える可能性があるため、助詞の省略や言い換えを検討してください。`,
					source: "narrative-nano-linter:particle-repetition"
				});
			}
		}
		return diagnostics;
	}
	/**
	* Detects subject-predicate dependency mismatch or twist in a sentence.
	*/
	static detectSubjectPredicateMismatch(sentence, sentenceOffset, options) {
		const opts = {
			...SyntacticLinterRules.DEFAULT_OPTIONS,
			...options
		};
		const diagnostics = [];
		let inspectionText = sentence;
		if (/(?:――|──)/.test(sentence)) {
			if (/(?:――|──)[^――──]+(?:である|だ|だった|でした)[。！？\n]?$/.test(sentence)) return [];
			inspectionText = sentence.replace(/(?:――|──)[^――──]+(?:――|──)/g, "、");
		}
		if (SyntacticLinterRules.hasSubjectPredicateMismatchPattern(inspectionText)) {
			const score = SyntacticLinterRules.calculateSyntacticScore(sentence, opts);
			const from = sentenceOffset + (sentence.match(/(?:[^\s。、]{1,20})(?:は|が|のは|としては)/)?.index ?? 0);
			const to = sentenceOffset + sentence.length;
			diagnostics.push({
				from,
				to,
				severity: "warning",
				message: `主語と述語の文末係り受けのねじれ（主述不整合）を検知しました。(構文スコア: ${(score * 100).toFixed(0)}/100)`,
				source: "narrative-nano-linter:subject-predicate-mismatch"
			});
		}
		return diagnostics;
	}
	/**
	* Pattern analysis for subject-predicate mismatch (e.g., 「〜は、……と思ったからです。」)
	*/
	static hasSubjectPredicateMismatchPattern(sentence) {
		const trimmed = sentence.trim();
		if (/(?:――|──)/.test(trimmed)) return false;
		return /^(?:(?![^。、]*[の理由原因目的]は).)*?[はが]\s*[,、].*?(?:と思ったからです|と考えたからです|と感じたからです|からです|ためです|だからです|からである|ためである)[。!！?？]?$/.test(trimmed) || /[はが][,、].*?(?:と思った|と考え|と感じ).*?(?:からです|ためです)/.test(trimmed) || /(?:[彼我君彼女私自分][はが]|夢[はが]|目標[はが]|計画[はが]|行動[はが]|思い[はが]).*?(?:からです|ためです)[。!！?？]?$/.test(trimmed);
	}
	/**
	* Detects double negation patterns within a sentence.
	*/
	static detectDoubleNegation(sentence, sentenceOffset) {
		const diagnostics = [];
		const doubleNegationRegex = /(?:ないわけではない|ないわけじゃない|なくもない|なくはない|ないとは言えない|ないとは限らない|ざるを得ない|ないことはない|ないこともない|否定できない|否定はできない|ずにはいられない|ないではいられない|思わないでもない)/g;
		let match;
		while ((match = doubleNegationRegex.exec(sentence)) !== null) diagnostics.push({
			from: sentenceOffset + match.index,
			to: sentenceOffset + match.index + match[0].length,
			severity: "warning",
			message: `二重否定「${match[0]}」が検出されました。簡潔で明瞭な肯定表現への見直しを推奨します。`,
			source: "narrative-nano-linter:double-negation"
		});
		return diagnostics;
	}
	/**
	* Detects consecutive passive expressions (2 or more) in a single sentence.
	*/
	static detectConsecutivePassive(sentence, sentenceOffset) {
		const diagnostics = [];
		const passiveRegex = /(?:[ぁ-んァ-ヶー一-龠]{1,8}?(?:(?:[あかさたなはまやらわがざだばぱ])(?:れる|れた|れて|れば)|(?:される|された|されて|せられる|せられた)|(?:られる|られた|られて|られれば)))/g;
		const occurrences = [];
		let match;
		while ((match = passiveRegex.exec(sentence)) !== null) {
			const text = match[0];
			if ([
				"これ",
				"それ",
				"あれ",
				"だれ",
				"あふれる",
				"あふれた"
			].includes(text)) continue;
			const surrounding = sentence.slice(Math.max(0, match.index - 5), match.index + text.length + 5);
			if (/と(?:伝えられ|言われ|考えられ|思われ|見られ)/.test(surrounding)) continue;
			occurrences.push({
				index: match.index,
				length: match[0].length,
				text
			});
		}
		if (occurrences.length >= 2) for (const occ of occurrences) diagnostics.push({
			from: sentenceOffset + occ.index,
			to: sentenceOffset + occ.index + occ.length,
			severity: "warning",
			message: `同一文内で受身表現（計${occurrences.length}箇所）が連続しています。動作主が曖昧になりやすいため能動態への変更を検討してください。`,
			source: "narrative-nano-linter:consecutive-passive"
		});
		return diagnostics;
	}
	/**
	* Helper to split text into sentences while tracking document character offsets.
	*/
	static splitSentences(text) {
		const results = [];
		const sentenceDelimiterRegex = /[。\n!！?？]/g;
		let start = 0;
		let match;
		while ((match = sentenceDelimiterRegex.exec(text)) !== null) {
			const end = match.index + match[0].length;
			const sentence = text.slice(start, end);
			if (sentence.trim().length > 0) results.push({
				sentence,
				from: start,
				to: end
			});
			start = end;
		}
		if (start < text.length) {
			const sentence = text.slice(start);
			if (sentence.trim().length > 0) results.push({
				sentence,
				from: start,
				to: text.length
			});
		}
		return results;
	}
	/**
	* Helper to split a sentence into constituent clauses by punctuation (、, ――, ──, …, etc.)
	* and conjunctive particle boundaries to respect natural compound/complex sentence structures.
	*/
	static splitClauses(sentence) {
		const results = [];
		const clauseRegex = /[^、――──「」『』（）…：；\n]+(?:[、――──「」『』（）…：；\n]|$)/g;
		let match;
		while ((match = clauseRegex.exec(sentence)) !== null) if (match[0].trim().length > 0) results.push({
			clause: match[0],
			start: match.index,
			end: match.index + match[0].length
		});
		if (results.length === 0 && sentence.trim().length > 0) results.push({
			clause: sentence,
			start: 0,
			end: sentence.length
		});
		return results;
	}
	/**
	* Finds occurrences of a particle in a sentence with boundary awareness.
	*/
	static findParticleOccurrences(sentence, particle) {
		const occurrences = [];
		let searchPos = 0;
		while (searchPos < sentence.length) {
			const idx = sentence.indexOf(particle, searchPos);
			if (idx === -1) break;
			if (SyntacticLinterRules.isValidParticleOccurrence(sentence, idx, particle)) occurrences.push({ index: idx });
			searchPos = idx + particle.length;
		}
		return occurrences;
	}
	/**
	* Counts occurrences of a particle in a sentence.
	*/
	static countParticleOccurrences(sentence, particle) {
		return SyntacticLinterRules.findParticleOccurrences(sentence, particle).length;
	}
	/**
	* Particle boundary check to prevent false positives in kanji or compound words.
	*/
	static isValidParticleOccurrence(sentence, index, particle) {
		const prevChar = index > 0 ? sentence[index - 1] : "";
		const nextChar = index + particle.length < sentence.length ? sentence[index + particle.length] : "";
		if (particle === "が") {
			if (sentence.slice(Math.max(0, index - 2), index + 1) === "および") return false;
		}
		if (particle === "の") {
			const rest = sentence.slice(index);
			if (/^の(?:み|で|に|は|が|を|も|だ|か|よ|ね|どけ|どか)/.test(rest)) return false;
			if (index >= 1 && /^(?:手のひら|目の前|女の子|男の子)/.test(sentence.slice(index - 1))) return false;
			const prevTwoChars = sentence.slice(Math.max(0, index - 1), index + 1);
			if ([
				"この",
				"その",
				"あの",
				"どの",
				"もの",
				"かの"
			].includes(prevTwoChars)) return false;
			const prevThreeChars = sentence.slice(Math.max(0, index - 2), index + 1);
			if (["ものの", "ほんの"].includes(prevThreeChars)) return false;
		}
		if (particle === "と") {
			if (index > 0 && [
				"「",
				"『",
				"“",
				"\"",
				"‘",
				"`"
			].includes(prevChar) || index + 1 < sentence.length && [
				"」",
				"』",
				"”",
				"\"",
				"’",
				"`"
			].includes(nextChar)) return false;
			const rest = sentence.slice(index);
			if (/^と(?:き|ころ|おり|なり|ちゅう)/.test(rest)) return false;
			const before12 = sentence.slice(Math.max(0, index - 10), index + particle.length);
			if (/ひょっとする?と$/.test(before12) || /(?:きっ|ふ|ふっ|そっ|じっ|やっ|もっ|ずっ|堂々|凛|忽然|パッ|スッ|ハッ|バッ|サッ|じっくり|はっきり|くっきり|ゆったり|しっかりと?|ちゃん|なんと|まったく)と$/.test(before12)) return false;
			if (/^と(?:して|ともに|いう|いった|のこと|する|した|みる|みられる)/.test(rest)) return false;
			if (/^と(?:は思|思|は考|考|は言|言|は聞|聞|は感|感)/.test(rest)) return false;
			if (sentence.slice(Math.max(0, index - 2), index) === "こと" && /^として/.test(rest)) return false;
			if (/^とか/.test(rest)) return false;
		}
		return true;
	}
	/**
	* CodeMirror 6 Linter Extension factory function.
	*/
	static createLinterExtension(options) {
		return (view) => {
			const docText = typeof view?.state?.doc?.toString === "function" ? view.state.doc.toString() : typeof view === "string" ? view : "";
			return SyntacticLinterRules.analyze(docText, options);
		};
	}
	/**
	* Checks long-distance dependencies between subject/modifier and predicate (§3.3 & §4.3).
	* Flags extreme distances (> maxDependencyDistance), but soft-lands to intentional irregularity (破格)
	* under high polyphony & cadence, high tension & confession, or high crestFactor.
	*/
	static checkLongDistanceDependencies(sentence, sentenceOffset, pasRelations, kasaneTelemetry, maxDependencyDistance = 12) {
		const diagnostics = [];
		const maxDepDist = kasaneTelemetry?.dynamics?.maxDependencyDistance ?? maxDependencyDistance;
		const texture = kasaneTelemetry?.texture;
		const dynamics = kasaneTelemetry?.dynamics;
		const polyphony = texture?.polyphony ?? 0;
		const cadence = texture?.cadence ?? dynamics?.cadence ?? 0;
		const confession = texture?.confession ?? 0;
		const rawTension = texture?.tension ?? 0;
		const tension = rawTension > 1 ? rawTension / 100 : rawTension;
		const crestFactor = dynamics?.crestFactor ?? 1;
		const isIntentional = polyphony >= 70 && cadence >= 45 || tension >= .7 && confession >= 70 || crestFactor >= 2.5;
		if (pasRelations && pasRelations.length > 0) {
			for (const rel of pasRelations) for (const arg of rel.arguments) if (!arg.isZeroPronoun && arg.argIndex !== null) {
				const dist = Math.abs(rel.predicateIndex - arg.argIndex);
				if (dist > maxDepDist) {
					const subjectText = arg.argText ?? sentence.slice(arg.argIndex, Math.min(sentence.length, arg.argIndex + 4));
					const predText = rel.predicateText ?? sentence.slice(rel.predicateIndex, Math.min(sentence.length, rel.predicateIndex + 4));
					if (isIntentional) diagnostics.push({
						from: sentenceOffset + Math.min(arg.argIndex, rel.predicateIndex),
						to: sentenceOffset + Math.max(arg.argIndex, rel.predicateIndex) + 1,
						severity: "info",
						isIntentionalIrregularity: true,
						message: `【文体的破格（意図的演出）】主語・修飾語「${subjectText}」と述語「${predText}」の距離が離れていますが、高い文体張力・律動を伴う意図的な破格表現と判定されました。`,
						source: "narrative-nano-linter:long-dependency-distance"
					});
					else diagnostics.push({
						from: sentenceOffset + Math.min(arg.argIndex, rel.predicateIndex),
						to: sentenceOffset + Math.max(arg.argIndex, rel.predicateIndex) + 1,
						severity: "warning",
						isIntentionalIrregularity: false,
						message: `主語・修飾語「${subjectText}」と述語「${predText}」の係り受け距離（${dist}文字）が長すぎます。主述のねじれや読解困難を招く可能性があります。`,
						source: "narrative-nano-linter:long-dependency-distance"
					});
				}
			}
		} else {
			const topicMatch = sentence.match(/(?:^|[、。])([一-龠々ぁ-んァ-ヶa-zA-Z0-9]+[はが])/);
			if (topicMatch && topicMatch.index !== void 0) {
				const topicPos = topicMatch.index + (topicMatch[0].startsWith("、") || topicMatch[0].startsWith("。") ? 1 : 0);
				const endPos = sentence.length - 1;
				const dist = endPos - topicPos;
				if (dist > maxDepDist + 8) {
					const subjectText = topicMatch[1];
					const predText = sentence.slice(Math.max(0, sentence.length - 5), sentence.length);
					if (isIntentional) diagnostics.push({
						from: sentenceOffset + topicPos,
						to: sentenceOffset + endPos,
						severity: "info",
						isIntentionalIrregularity: true,
						message: `【文体的破格（意図的演出）】主語・修飾語「${subjectText}」と述語「${predText}」の距離が離れていますが、高い文体張力・律動を伴う意図的な破格表現と判定されました。`,
						source: "narrative-nano-linter:long-dependency-distance"
					});
					else diagnostics.push({
						from: sentenceOffset + topicPos,
						to: sentenceOffset + endPos,
						severity: "warning",
						isIntentionalIrregularity: false,
						message: `主語・修飾語「${subjectText}」と述語「${predText}」の係り受け距離（${dist}文字）が長すぎます。主述のねじれや読解困難を招く可能性があります。`,
						source: "narrative-nano-linter:long-dependency-distance"
					});
				}
			}
		}
		return diagnostics;
	}
	/**
	* Lint a single sentence with optional PAS relations and Kasane telemetry.
	*/
	static lintSentence(sentence, index = 0, pasRelations, kasaneTelemetry) {
		const diags = SyntacticLinterRules.analyze(sentence, { kasaneTelemetry });
		if (pasRelations && pasRelations.length > 0) {
			const filteredDiags = diags.filter((d) => d.source !== "narrative-nano-linter:long-dependency-distance");
			const longDepDiags = SyntacticLinterRules.checkLongDistanceDependencies(sentence, 0, pasRelations, kasaneTelemetry);
			filteredDiags.push(...longDepDiags);
			return filteredDiags;
		}
		return diags;
	}
	/**
	* Lint full document sentences with per-sentence PAS relations and Kasane telemetry.
	*/
	static lintDocument(sentences, pasRelationsPerSentence, kasaneTelemetryPerSentence) {
		const diagnostics = [];
		let docOffset = 0;
		for (let i = 0; i < sentences.length; i++) {
			const sent = sentences[i];
			const pas = pasRelationsPerSentence?.[i];
			const telemetry = Array.isArray(kasaneTelemetryPerSentence) ? kasaneTelemetryPerSentence[i] : kasaneTelemetryPerSentence;
			const sentDiags = SyntacticLinterRules.lintSentence(sent, i, pas, telemetry);
			for (const d of sentDiags) diagnostics.push({
				...d,
				from: d.from + docOffset,
				to: d.to + docOffset
			});
			docOffset += sent.length;
		}
		return diagnostics;
	}
};
//#endregion
//#region ../narrative-nano/src/tokenizer/CharTokenizer.ts
/** 2,048 fixed vocabulary array */
var VOCAB_TABLE = [
	"[PAD]",
	"[UNK]",
	"[BOS]",
	"[EOS]",
	"[MASK]",
	"[CLS]",
	"[SEP]",
	"[RESERVED]",
	"\n",
	"	",
	" ",
	"!",
	"\"",
	"#",
	"$",
	"%",
	"&",
	"'",
	"(",
	")",
	"*",
	"+",
	",",
	"-",
	".",
	"/",
	"0",
	"1",
	"2",
	"3",
	"4",
	"5",
	"6",
	"7",
	"8",
	"9",
	":",
	";",
	"<",
	"=",
	">",
	"?",
	"@",
	"A",
	"B",
	"C",
	"D",
	"E",
	"F",
	"G",
	"H",
	"I",
	"J",
	"K",
	"L",
	"M",
	"N",
	"O",
	"P",
	"Q",
	"R",
	"S",
	"T",
	"U",
	"V",
	"W",
	"X",
	"Y",
	"Z",
	"[",
	"\\",
	"]",
	"^",
	"_",
	"`",
	"a",
	"b",
	"c",
	"d",
	"e",
	"f",
	"g",
	"h",
	"i",
	"j",
	"k",
	"l",
	"m",
	"n",
	"o",
	"p",
	"q",
	"r",
	"s",
	"t",
	"u",
	"v",
	"w",
	"x",
	"y",
	"z",
	"{",
	"|",
	"}",
	"~",
	"　",
	"、",
	"。",
	"・",
	"…",
	"―",
	"ー",
	"！",
	"？",
	"「",
	"」",
	"『",
	"』",
	"（",
	"）",
	"【",
	"】",
	"〈",
	"〉",
	"《",
	"》",
	"〔",
	"〕",
	"［",
	"］",
	"｛",
	"｝",
	"＜",
	"＞",
	"：",
	"；",
	"＋",
	"－",
	"＝",
	"＊",
	"％",
	"＃",
	"＠",
	"＆",
	"｜",
	"／",
	"￥",
	"‘",
	"’",
	"“",
	"”",
	"〜",
	"‥",
	"ゝ",
	"ゞ",
	"ヽ",
	"ヾ",
	"々",
	"〇",
	"〆",
	"※",
	"〒",
	"→",
	"←",
	"↑",
	"↓",
	"◆",
	"◇",
	"■",
	"□",
	"▲",
	"△",
	"▼",
	"▽",
	"★",
	"☆",
	"♪",
	"†",
	"‡",
	"ぁ",
	"あ",
	"ぃ",
	"い",
	"ぅ",
	"う",
	"ぇ",
	"え",
	"ぉ",
	"お",
	"か",
	"が",
	"き",
	"ぎ",
	"く",
	"ぐ",
	"け",
	"げ",
	"こ",
	"ご",
	"さ",
	"ざ",
	"し",
	"じ",
	"す",
	"ず",
	"せ",
	"ぜ",
	"そ",
	"ぞ",
	"た",
	"だ",
	"ち",
	"ぢ",
	"っ",
	"つ",
	"づ",
	"て",
	"で",
	"と",
	"ど",
	"な",
	"に",
	"ぬ",
	"ね",
	"の",
	"は",
	"ば",
	"ぱ",
	"ひ",
	"び",
	"ぴ",
	"ふ",
	"ぶ",
	"ぷ",
	"へ",
	"べ",
	"ぺ",
	"ほ",
	"ぼ",
	"ぽ",
	"ま",
	"み",
	"む",
	"め",
	"も",
	"ゃ",
	"や",
	"ゅ",
	"ゆ",
	"ょ",
	"よ",
	"ら",
	"り",
	"る",
	"れ",
	"ろ",
	"ゎ",
	"わ",
	"ゐ",
	"ゑ",
	"を",
	"ん",
	"ゔ",
	"ゕ",
	"ゖ",
	"ァ",
	"ア",
	"ィ",
	"イ",
	"ゥ",
	"ウ",
	"ェ",
	"エ",
	"ォ",
	"オ",
	"カ",
	"ガ",
	"キ",
	"ギ",
	"ク",
	"グ",
	"ケ",
	"ゲ",
	"コ",
	"ゴ",
	"サ",
	"ザ",
	"シ",
	"ジ",
	"ス",
	"ズ",
	"セ",
	"ゼ",
	"ソ",
	"ゾ",
	"タ",
	"ダ",
	"チ",
	"ヂ",
	"ッ",
	"ツ",
	"ヅ",
	"テ",
	"デ",
	"ト",
	"ド",
	"ナ",
	"ニ",
	"ヌ",
	"ネ",
	"ノ",
	"ハ",
	"バ",
	"パ",
	"ヒ",
	"ビ",
	"ピ",
	"フ",
	"ブ",
	"プ",
	"ヘ",
	"ベ",
	"ペ",
	"ホ",
	"ボ",
	"ポ",
	"マ",
	"ミ",
	"ム",
	"メ",
	"モ",
	"ャ",
	"ヤ",
	"ュ",
	"ユ",
	"ョ",
	"ヨ",
	"ラ",
	"リ",
	"ル",
	"レ",
	"ロ",
	"ヮ",
	"ワ",
	"ヰ",
	"ヱ",
	"ヲ",
	"ン",
	"ヴ",
	"ヵ",
	"ヶ",
	"ヷ",
	"ヸ",
	"ヹ",
	"ヺ",
	"吾",
	"輩",
	"猫",
	"私",
	"僕",
	"俺",
	"君",
	"彼",
	"女",
	"名",
	"前",
	"無",
	"高",
	"崎",
	"塚",
	"鴎",
	"凛",
	"蓮",
	"葵",
	"翔",
	"咲",
	"桜",
	"茜",
	"楓",
	"雫",
	"颯",
	"紬",
	"凪",
	"瑛",
	"澪",
	"杏",
	"結",
	"芽",
	"萌",
	"遥",
	"蒼",
	"隼",
	"拓",
	"悠",
	"駿",
	"龍",
	"耀",
	"琉",
	"涼",
	"栞",
	"奈",
	"莉",
	"乃",
	"華",
	"冴",
	"渚",
	"絢",
	"綾",
	"霞",
	"桂",
	"瞳",
	"朔",
	"爽",
	"菫",
	"翠",
	"鳳",
	"雅",
	"暁",
	"瑠",
	"璃",
	"緋",
	"紫",
	"琥",
	"珀",
	"殺",
	"闇",
	"光",
	"影",
	"剣",
	"魔",
	"法",
	"勇",
	"王",
	"神",
	"姫",
	"皇",
	"帝",
	"騎",
	"士",
	"妖",
	"精",
	"一",
	"右",
	"雨",
	"円",
	"音",
	"下",
	"火",
	"花",
	"貝",
	"学",
	"気",
	"九",
	"休",
	"玉",
	"金",
	"空",
	"月",
	"犬",
	"見",
	"口",
	"校",
	"左",
	"三",
	"山",
	"子",
	"四",
	"糸",
	"字",
	"耳",
	"七",
	"車",
	"手",
	"十",
	"出",
	"小",
	"上",
	"森",
	"人",
	"水",
	"正",
	"生",
	"青",
	"夕",
	"石",
	"赤",
	"千",
	"川",
	"先",
	"早",
	"足",
	"村",
	"大",
	"男",
	"竹",
	"中",
	"虫",
	"町",
	"天",
	"田",
	"土",
	"二",
	"日",
	"入",
	"年",
	"白",
	"八",
	"百",
	"文",
	"木",
	"本",
	"目",
	"立",
	"力",
	"林",
	"六",
	"引",
	"羽",
	"雲",
	"園",
	"遠",
	"黄",
	"何",
	"科",
	"夏",
	"家",
	"歌",
	"画",
	"回",
	"会",
	"海",
	"絵",
	"外",
	"角",
	"楽",
	"活",
	"間",
	"丸",
	"岩",
	"顔",
	"汽",
	"記",
	"帰",
	"弓",
	"牛",
	"魚",
	"京",
	"強",
	"教",
	"近",
	"兄",
	"形",
	"計",
	"元",
	"言",
	"原",
	"戸",
	"古",
	"午",
	"後",
	"語",
	"工",
	"公",
	"広",
	"交",
	"考",
	"行",
	"合",
	"谷",
	"国",
	"黒",
	"今",
	"才",
	"細",
	"作",
	"算",
	"止",
	"市",
	"矢",
	"姉",
	"思",
	"紙",
	"寺",
	"自",
	"時",
	"室",
	"社",
	"弱",
	"首",
	"秋",
	"週",
	"春",
	"書",
	"少",
	"場",
	"色",
	"食",
	"心",
	"新",
	"親",
	"図",
	"数",
	"西",
	"声",
	"星",
	"晴",
	"切",
	"雪",
	"船",
	"線",
	"組",
	"走",
	"多",
	"太",
	"体",
	"台",
	"地",
	"池",
	"知",
	"茶",
	"昼",
	"長",
	"鳥",
	"朝",
	"直",
	"通",
	"弟",
	"店",
	"点",
	"電",
	"刀",
	"冬",
	"当",
	"東",
	"答",
	"頭",
	"同",
	"道",
	"読",
	"内",
	"南",
	"肉",
	"馬",
	"買",
	"売",
	"麦",
	"半",
	"番",
	"父",
	"風",
	"分",
	"章",
	"用",
	"曜",
	"来",
	"理",
	"話",
	"悪",
	"安",
	"暗",
	"医",
	"委",
	"意",
	"育",
	"員",
	"院",
	"飲",
	"運",
	"泳",
	"駅",
	"央",
	"横",
	"屋",
	"温",
	"化",
	"荷",
	"界",
	"開",
	"階",
	"寒",
	"感",
	"漢",
	"館",
	"岸",
	"起",
	"期",
	"客",
	"究",
	"急",
	"級",
	"宮",
	"球",
	"去",
	"橋",
	"業",
	"曲",
	"局",
	"銀",
	"区",
	"苦",
	"具",
	"係",
	"軽",
	"血",
	"決",
	"研",
	"県",
	"庫",
	"湖",
	"向",
	"幸",
	"港",
	"号",
	"根",
	"祭",
	"皿",
	"仕",
	"死",
	"使",
	"始",
	"指",
	"歯",
	"詩",
	"次",
	"事",
	"持",
	"式",
	"実",
	"写",
	"者",
	"主",
	"取",
	"守",
	"酒",
	"受",
	"州",
	"拾",
	"終",
	"集",
	"重",
	"宿",
	"所",
	"暑",
	"助",
	"昭",
	"消",
	"商",
	"勝",
	"乗",
	"植",
	"申",
	"身",
	"真",
	"深",
	"進",
	"世",
	"整",
	"昔",
	"全",
	"相",
	"送",
	"想",
	"息",
	"族",
	"他",
	"打",
	"対",
	"待",
	"代",
	"第",
	"題",
	"炭",
	"短",
	"談",
	"着",
	"注",
	"柱",
	"丁",
	"帳",
	"調",
	"追",
	"定",
	"庭",
	"笛",
	"鉄",
	"転",
	"都",
	"度",
	"投",
	"豆",
	"島",
	"湯",
	"登",
	"等",
	"動",
	"童",
	"農",
	"波",
	"配",
	"倍",
	"箱",
	"畑",
	"発",
	"反",
	"坂",
	"板",
	"皮",
	"妃",
	"匹",
	"樋",
	"表",
	"秒",
	"病",
	"品",
	"負",
	"部",
	"服",
	"福",
	"物",
	"平",
	"返",
	"勉",
	"弁",
	"保",
	"枚",
	"役",
	"薬",
	"由",
	"油",
	"有",
	"遊",
	"予",
	"羊",
	"洋",
	"葉",
	"陽",
	"様",
	"落",
	"流",
	"旅",
	"両",
	"緑",
	"礼",
	"和",
	"愛",
	"案",
	"以",
	"衣",
	"位",
	"囲",
	"胃",
	"印",
	"英",
	"栄",
	"塩",
	"億",
	"加",
	"果",
	"貨",
	"課",
	"改",
	"械",
	"害",
	"街",
	"各",
	"覚",
	"完",
	"官",
	"管",
	"関",
	"観",
	"願",
	"希",
	"季",
	"紀",
	"喜",
	"旗",
	"器",
	"機",
	"議",
	"求",
	"泣",
	"救",
	"給",
	"清",
	"挙",
	"漁",
	"共",
	"協",
	"鏡",
	"競",
	"極",
	"訓",
	"軍",
	"郡",
	"径",
	"型",
	"景",
	"芸",
	"欠",
	"建",
	"健",
	"験",
	"固",
	"功",
	"好",
	"康",
	"航",
	"告",
	"差",
	"菜",
	"最",
	"材",
	"昨",
	"札",
	"刷",
	"察",
	"参",
	"産",
	"散",
	"残",
	"氏",
	"試",
	"児",
	"治",
	"滋",
	"辞",
	"鹿",
	"失",
	"借",
	"種",
	"周",
	"祝",
	"順",
	"初",
	"松",
	"笑",
	"唱",
	"焼",
	"照",
	"城",
	"縄",
	"成",
	"静",
	"説",
	"折",
	"浅",
	"単",
	"戦",
	"選",
	"然",
	"争",
	"倉",
	"巣",
	"束",
	"側",
	"続",
	"卒",
	"孫",
	"帯",
	"隊",
	"達",
	"置",
	"典",
	"伝",
	"灯",
	"働",
	"特",
	"徳",
	"毒",
	"熱",
	"念",
	"信",
	"不",
	"付",
	"夫",
	"府",
	"副",
	"粉",
	"兵",
	"別",
	"辺",
	"変",
	"便",
	"包",
	"牧",
	"博",
	"飯",
	"飛",
	"必",
	"票",
	"標",
	"圧",
	"移",
	"因",
	"永",
	"営",
	"衛",
	"易",
	"益",
	"液",
	"演",
	"応",
	"往",
	"可",
	"仮",
	"価",
	"過",
	"賀",
	"快",
	"解",
	"格",
	"確",
	"額",
	"刊",
	"幹",
	"慣",
	"眼",
	"基",
	"寄",
	"規",
	"技",
	"義",
	"逆",
	"久",
	"旧",
	"居",
	"境",
	"均",
	"禁",
	"句",
	"群",
	"経",
	"潔",
	"件",
	"券",
	"険",
	"検",
	"限",
	"現",
	"減",
	"故",
	"個",
	"護",
	"効",
	"厚",
	"耕",
	"鉱",
	"構",
	"興",
	"講",
	"再",
	"妻",
	"採",
	"際",
	"在",
	"財",
	"罪",
	"雑",
	"酸",
	"賛",
	"支",
	"志",
	"枝",
	"師",
	"資",
	"飼",
	"示",
	"似",
	"識",
	"舎",
	"謝",
	"煮",
	"射",
	"捨",
	"釈",
	"授",
	"修",
	"述",
	"術",
	"準",
	"序",
	"除",
	"承",
	"招",
	"証",
	"条",
	"状",
	"情",
	"常",
	"織",
	"職",
	"制",
	"性",
	"政",
	"勢",
	"製",
	"税",
	"責",
	"績",
	"接",
	"設",
	"舌",
	"絶",
	"銭",
	"祖",
	"素",
	"総",
	"造",
	"像",
	"増",
	"則",
	"測",
	"属",
	"率",
	"損",
	"退",
	"貸",
	"態",
	"団",
	"断",
	"築",
	"張",
	"提",
	"程",
	"適",
	"敵",
	"統",
	"銅",
	"導",
	"独",
	"任",
	"能",
	"破",
	"犯",
	"判",
	"版",
	"比",
	"肥",
	"非",
	"備",
	"費",
	"批",
	"秘",
	"婦",
	"富",
	"布",
	"武",
	"復",
	"複",
	"仏",
	"編",
	"墓",
	"報",
	"豊",
	"防",
	"貿",
	"暴",
	"脈",
	"務",
	"夢",
	"迷",
	"綿",
	"模",
	"訳",
	"預",
	"容",
	"留",
	"領",
	"異",
	"遺",
	"域",
	"宇",
	"映",
	"延",
	"沿",
	"我",
	"灰",
	"拡",
	"革",
	"閣",
	"割",
	"株",
	"干",
	"巻",
	"看",
	"簡",
	"危",
	"机",
	"揮",
	"貴",
	"疑",
	"吸",
	"供",
	"胸",
	"郷",
	"勤",
	"筋",
	"系",
	"敬",
	"警",
	"劇",
	"穴",
	"絹",
	"権",
	"憲",
	"源",
	"厳",
	"己",
	"呼",
	"誤",
	"后",
	"孝",
	"紅",
	"降",
	"鋼",
	"刻",
	"穀",
	"骨",
	"困",
	"砂",
	"座",
	"済",
	"裁",
	"策",
	"冊",
	"姿",
	"至",
	"視",
	"詞",
	"誌",
	"磁",
	"尺",
	"若",
	"樹",
	"収",
	"宗",
	"就",
	"衆",
	"従",
	"縦",
	"縮",
	"熟",
	"純",
	"処",
	"署",
	"諸",
	"将",
	"傷",
	"障",
	"蒸",
	"針",
	"仁",
	"垂",
	"推",
	"寸",
	"盛",
	"聖",
	"誠",
	"宣",
	"専",
	"泉",
	"洗",
	"染",
	"善",
	"創",
	"奏",
	"層",
	"操",
	"蔵",
	"臓",
	"存",
	"尊",
	"展",
	"探",
	"誕",
	"段",
	"暖",
	"値",
	"宙",
	"忠",
	"著",
	"庁",
	"頂",
	"腸",
	"潮",
	"賃",
	"痛",
	"討",
	"党",
	"糖",
	"得",
	"届",
	"難",
	"乳",
	"認",
	"納",
	"脳",
	"派",
	"拝",
	"背",
	"肺",
	"俳",
	"班",
	"晩",
	"否",
	"腹",
	"奮",
	"並",
	"陛",
	"閉",
	"片",
	"補",
	"暮",
	"宝",
	"訪",
	"亡",
	"忘",
	"棒",
	"幕",
	"密",
	"盟",
	"郵",
	"優",
	"幼",
	"欲",
	"翌",
	"乱",
	"卵",
	"覧",
	"裏",
	"律",
	"臨",
	"朗",
	"論",
	"丂",
	"丄",
	"丅",
	"丆",
	"万",
	"丈",
	"丌",
	"与",
	"丏",
	"丐",
	"丑",
	"丒",
	"专",
	"且",
	"丕",
	"丗",
	"丘",
	"丙",
	"业",
	"丛",
	"东",
	"丝",
	"丞",
	"丟",
	"丠",
	"丢",
	"丣",
	"两",
	"严",
	"丧",
	"丨",
	"丩",
	"个",
	"丫",
	"丬",
	"丮",
	"丯",
	"丰",
	"丱",
	"串",
	"丳",
	"临",
	"丵",
	"丶",
	"丷",
	"丹",
	"为",
	"丼",
	"丽",
	"举",
	"丿",
	"乀",
	"乁",
	"乂",
	"乄",
	"乆",
	"乇",
	"么",
	"义",
	"乊",
	"之",
	"乌",
	"乍",
	"乎",
	"乏",
	"乐",
	"乑",
	"乒",
	"乓",
	"乔",
	"乕",
	"乖",
	"乘",
	"乙",
	"乚",
	"乛",
	"乜",
	"乞",
	"也",
	"习",
	"乡",
	"乢",
	"乣",
	"乤",
	"乥",
	"书",
	"乧",
	"乨",
	"乩",
	"乪",
	"乫",
	"乬",
	"乭",
	"乮",
	"乯",
	"买",
	"乲",
	"乴",
	"乵",
	"乶",
	"乷",
	"乸",
	"乹",
	"乺",
	"乻",
	"乼",
	"乽",
	"乾",
	"乿",
	"亀",
	"亁",
	"亂",
	"亃",
	"亄",
	"亅",
	"了",
	"亇",
	"亊",
	"亍",
	"于",
	"亏",
	"亐",
	"云",
	"互",
	"亓",
	"五",
	"井",
	"亖",
	"亗",
	"亘",
	"亙",
	"亚",
	"些",
	"亜",
	"亝",
	"亞",
	"亟",
	"亠",
	"亢",
	"亣",
	"亥",
	"亦",
	"产",
	"亨",
	"亩",
	"亪",
	"享",
	"亭",
	"亮",
	"亯",
	"亰",
	"亱",
	"亲",
	"亳",
	"亴",
	"亵",
	"亶",
	"亷",
	"亸",
	"亹",
	"亻",
	"亼",
	"亽",
	"亾",
	"亿",
	"什",
	"仂",
	"仃",
	"仄",
	"仅",
	"仆",
	"仇",
	"仈",
	"仉",
	"介",
	"仌",
	"仍",
	"从",
	"仐",
	"仑",
	"仒",
	"仓",
	"仔",
	"仗",
	"仙",
	"仚",
	"仛",
	"仜",
	"仝",
	"仞",
	"仟",
	"仠",
	"仡",
	"仢",
	"令",
	"仦",
	"仧",
	"仨",
	"仩",
	"仪",
	"仫",
	"们",
	"仭",
	"仯",
	"仰",
	"仱",
	"仲",
	"仳",
	"仴",
	"仵",
	"价",
	"仸",
	"仹",
	"仺",
	"仼",
	"份",
	"仾",
	"仿",
	"伀",
	"企",
	"伂",
	"伃",
	"伄",
	"伅",
	"伆",
	"伇",
	"伈",
	"伉",
	"伊",
	"伋",
	"伌",
	"伍",
	"伎",
	"伏",
	"伐",
	"伒",
	"伓",
	"伔",
	"伕",
	"伖",
	"众",
	"优",
	"伙",
	"伛",
	"伜",
	"伞",
	"伟",
	"传",
	"伡",
	"伢",
	"伣",
	"伤",
	"伥",
	"伦",
	"伧",
	"伨",
	"伩",
	"伪",
	"伫",
	"伬",
	"伭",
	"伮",
	"伯",
	"估",
	"伱",
	"伲",
	"伳",
	"伴",
	"伵",
	"伶",
	"伷",
	"伸",
	"伹",
	"伺",
	"伻",
	"伽",
	"伾",
	"伿",
	"佀",
	"佁",
	"佂",
	"佃",
	"佄",
	"佅",
	"但",
	"佇",
	"佈",
	"佉",
	"佊",
	"佋",
	"佌",
	"低",
	"住",
	"佐",
	"佑",
	"佒",
	"佔",
	"佖",
	"佗",
	"佘",
	"余",
	"佚",
	"佛",
	"佝",
	"佞",
	"佟",
	"你",
	"佡",
	"佢",
	"佣",
	"佤",
	"佥",
	"佦",
	"佧",
	"佨",
	"佩",
	"佪",
	"佫",
	"佬",
	"佭",
	"佮",
	"佯",
	"佰",
	"佱",
	"佲",
	"佳",
	"佴",
	"併",
	"佶",
	"佷",
	"佸",
	"佹",
	"佺",
	"佻",
	"佼",
	"佽",
	"佾",
	"侀",
	"侁",
	"侂",
	"侃",
	"侄",
	"侅",
	"來",
	"侇",
	"侈",
	"侉",
	"侊",
	"例",
	"侌",
	"侍",
	"侎",
	"侏",
	"侐",
	"侑",
	"侒",
	"侓",
	"侔",
	"侕",
	"侖",
	"侗",
	"侘",
	"侙",
	"侚",
	"侜",
	"依",
	"侞",
	"侟",
	"侠",
	"侢",
	"侣",
	"侤",
	"侥",
	"侦",
	"侧",
	"侨",
	"侩",
	"侪",
	"侫",
	"侬",
	"侭",
	"侮",
	"侯",
	"侰",
	"侱",
	"侲",
	"侳",
	"侴",
	"侵",
	"侶",
	"侷",
	"侸",
	"侹",
	"侺",
	"侻",
	"侼",
	"侽",
	"侾",
	"俀",
	"俁",
	"促",
	"俄",
	"俅",
	"俆",
	"俇",
	"俈",
	"俉",
	"俊",
	"俋",
	"俌",
	"俍",
	"俎",
	"俏",
	"俐",
	"俑",
	"俒",
	"俓",
	"俔",
	"俕",
	"俖",
	"俗",
	"俘",
	"俙",
	"俚",
	"俛",
	"俜",
	"俞",
	"俟",
	"俠",
	"俢",
	"俣",
	"俤",
	"俥",
	"俦",
	"俧",
	"俨",
	"俩",
	"俪",
	"俫",
	"俬",
	"俭",
	"俯",
	"俰",
	"俱",
	"俲",
	"俴",
	"俵",
	"俶",
	"俷",
	"俸",
	"俹",
	"俻",
	"俼",
	"俽",
	"俾",
	"俿",
	"倀",
	"倁",
	"倂",
	"倃",
	"倄",
	"倅",
	"倆",
	"倇",
	"倈",
	"倊",
	"倌",
	"倎",
	"倏",
	"倐",
	"們",
	"倒",
	"倓",
	"倔",
	"倕",
	"倖",
	"倗",
	"倘",
	"候",
	"倚",
	"倛",
	"倜",
	"倝",
	"倞",
	"倠",
	"倡",
	"倢",
	"倣",
	"倥",
	"倦",
	"倧",
	"倨",
	"倩",
	"倪",
	"倫",
	"倬",
	"倭",
	"倮",
	"倯",
	"倰",
	"倱",
	"倲",
	"倳",
	"倴",
	"倵",
	"倶",
	"倷",
	"倸",
	"倹",
	"债",
	"倻",
	"值",
	"倽",
	"倾",
	"倿",
	"偀",
	"偁",
	"偂",
	"偃",
	"偄",
	"偅",
	"偆",
	"假",
	"偈",
	"偉",
	"偊",
	"偋",
	"偌",
	"偍",
	"偎",
	"偏",
	"偐",
	"偑",
	"偒",
	"偓",
	"偔",
	"偕",
	"偖",
	"偗",
	"偘",
	"偙",
	"做",
	"偛",
	"停",
	"偝",
	"偞",
	"偟",
	"偠",
	"偡",
	"偢",
	"偣",
	"偤",
	"偦",
	"偧",
	"偨",
	"偩",
	"偪",
	"偫",
	"偬",
	"偭",
	"偮",
	"偯",
	"偰",
	"偱",
	"偲",
	"偳",
	"偵",
	"偶",
	"偷",
	"偸",
	"偹",
	"偺",
	"偻",
	"偼",
	"偽",
	"偾",
	"偿",
	"傀",
	"傁",
	"傂",
	"傃",
	"傄",
	"傅",
	"傆",
	"傇",
	"傈",
	"傉",
	"傊",
	"傋",
	"傌",
	"傍",
	"傎",
	"傏",
	"傐",
	"傑",
	"傒",
	"傓",
	"傔",
	"傕",
	"傖",
	"傗",
	"傘",
	"傚",
	"傛",
	"傜",
	"傝",
	"傞",
	"傟",
	"傠",
	"傡",
	"傢",
	"傣",
	"傤",
	"傥",
	"傦",
	"傧",
	"储",
	"傩",
	"傪",
	"傫",
	"催",
	"傭",
	"傮",
	"傯",
	"傰",
	"傱",
	"傲",
	"傳",
	"傴",
	"債",
	"傶",
	"傸",
	"傹",
	"傺",
	"傻",
	"傼",
	"傽",
	"傾",
	"傿",
	"僀",
	"僁",
	"僂",
	"僃",
	"僄",
	"僅",
	"僆",
	"僇",
	"僈",
	"僉",
	"僊",
	"僋",
	"僌",
	"僎",
	"僐",
	"僑",
	"僒",
	"僓",
	"僔",
	"僖",
	"僗",
	"僘",
	"僙",
	"僚",
	"僛",
	"僜",
	"僝",
	"僞",
	"僟",
	"僠",
	"僡",
	"僢",
	"僣",
	"僤",
	"僥",
	"僦",
	"僧",
	"僨",
	"僩",
	"僪",
	"僫",
	"僬",
	"僭",
	"僮",
	"僯",
	"僰",
	"僱",
	"僲",
	"僳",
	"僴",
	"僵",
	"僶",
	"僷",
	"僸",
	"價",
	"僺",
	"僻",
	"僼",
	"僽",
	"僾",
	"僿",
	"儀",
	"儁",
	"儂",
	"儃",
	"儅",
	"儆",
	"儇",
	"儈",
	"儉",
	"儊",
	"儋",
	"儌",
	"儍"
];
/** Inverted map: char -> tokenId */
var VOCAB_MAP = /* @__PURE__ */ new Map();
VOCAB_TABLE.forEach((char, idx) => {
	VOCAB_MAP.set(char, idx);
});
//#endregion
//#region ../worldcraft/src/consistency/AhoCorasickAutomaton.ts
var TrieNode = class {
	children = /* @__PURE__ */ new Map();
	fail = null;
	outputs = [];
};
var AhoCorasickAutomaton = class {
	root = new TrieNode();
	isBuilt = false;
	addPattern(keyword, payload = null) {
		if (!keyword) return;
		this.isBuilt = false;
		let current = this.root;
		for (const char of keyword) {
			let next = current.children.get(char);
			if (!next) {
				next = new TrieNode();
				current.children.set(char, next);
			}
			current = next;
		}
		current.outputs.push({
			keyword,
			payload
		});
	}
	build() {
		const queue = [];
		for (const child of this.root.children.values()) {
			child.fail = this.root;
			queue.push(child);
		}
		while (queue.length > 0) {
			const current = queue.shift();
			for (const [char, childNode] of current.children.entries()) {
				let fallback = current.fail;
				while (fallback && !fallback.children.has(char)) fallback = fallback.fail;
				childNode.fail = fallback ? fallback.children.get(char) : this.root;
				if (childNode.fail && childNode.fail.outputs.length > 0) childNode.outputs = childNode.outputs.concat(childNode.fail.outputs);
				queue.push(childNode);
			}
		}
		this.isBuilt = true;
	}
	search(text) {
		if (!this.isBuilt) this.build();
		const results = [];
		let current = this.root;
		for (let i = 0; i < text.length; i++) {
			const char = text[i];
			while (current !== this.root && !current.children.has(char)) current = current.fail || this.root;
			current = current.children.get(char) || this.root;
			if (current.outputs.length > 0) for (const out of current.outputs) results.push({
				start: i - out.keyword.length + 1,
				end: i + 1,
				keyword: out.keyword,
				payload: out.payload
			});
		}
		return results;
	}
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
	const numericValues = Object.values(entries).filter((v) => typeof v === "number");
	return Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
}
function joinValues(array, separator = "|") {
	return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
	if (typeof value === "bigint") return value.toString();
	return value;
}
var Cached = class {
	constructor(getter) {
		this._getter = getter;
		this._value = void 0;
	}
	get value() {
		const getter = this._getter;
		if (getter !== void 0) {
			this._value = getter();
			this._getter = void 0;
		}
		return this._value;
	}
};
function cached(getter) {
	return new Cached(getter);
}
function nullish(input) {
	return input === null || input === void 0;
}
function cleanRegex(source) {
	const start = source.startsWith("^") ? 1 : 0;
	const end = source.endsWith("$") ? source.length - 1 : source.length;
	return source.slice(start, end);
}
function floatSafeRemainder$1(val, step) {
	const ratio = val / step;
	const roundedRatio = Math.round(ratio);
	const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
	if (Math.abs(ratio - roundedRatio) < tolerance) return 0;
	return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
	Object.defineProperty(target, prop, {
		value,
		writable: true,
		enumerable: true,
		configurable: true
	});
}
/**
* Whichever object a def's `shape` currently answers from: the one the caller passed until the first read, the frozen copy after it.
*
* Its keys and descriptors read without invoking anything, which is what lets a discriminated union check its discriminator, and the cycle walk read a shape, without resolving a getter that references the schema being constructed. A def that answers `shape` from an accessor of its own has none.
*/
function rawShape(def) {
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
	return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
	Object.defineProperty(target, key, {
		get() {
			const value = getter();
			assignProp(this, key, value);
			return value;
		},
		enumerable: true,
		configurable: true
	});
}
function putProp(target, key, value) {
	if (key in target) assignProp(target, key, value);
	else target[key] = value;
}
/**
* Copies `keys` of `source`'s shape onto `target`, each value passed through `wrap`.
*
* A key the source has resolved is copied through now, so the derived shape states it outright and nothing has to resolve it to learn what it holds. A key the source still defers stays deferred, and reads back through the source's own `shape`, so it resolves once and both shapes get that one schema.
*/
function mirrorShape(target, source, keys, wrap) {
	const raw = sourceShape(source);
	for (const key of keys) {
		const desc = Object.getOwnPropertyDescriptor(raw, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => {
			const value = source._zod.def.shape[key];
			return wrap ? wrap(value, key) : value;
		});
		else putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
	}
}
function mirrorProps(target, source) {
	for (const key of Reflect.ownKeys(source)) {
		const desc = Object.getOwnPropertyDescriptor(source, key);
		if (!desc.enumerable) continue;
		if (desc.get) deferProp(target, key, () => source[key]);
		else putProp(target, key, desc.value);
	}
}
function mergeDefs(...defs) {
	const mergedDescriptors = {};
	for (const def of defs) {
		const descriptors = Object.getOwnPropertyDescriptors(def);
		Object.assign(mergedDescriptors, descriptors);
	}
	return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
	return JSON.stringify(str);
}
function slugify(input) {
	return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
	return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__*/ cached(() => {
	if (globalConfig.jitless) return false;
	if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) return false;
	try {
		new Function("");
		return true;
	} catch (_) {
		return false;
	}
});
function isPlainObject(o) {
	if (isObject(o) === false) return false;
	const ctor = o.constructor;
	if (ctor === void 0) return true;
	if (typeof ctor !== "function") return true;
	const prot = ctor.prototype;
	if (isObject(prot) === false) return false;
	if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) return false;
	return true;
}
function shallowClone(o) {
	if (isPlainObject(o)) return { ...o };
	if (Array.isArray(o)) return [...o];
	if (o instanceof Map) return new Map(o);
	if (o instanceof Set) return new Set(o);
	return o;
}
var propertyKeyTypes = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function escapeRegex$1(str) {
	return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
	const cl = new inst._zod.constr(def ?? inst._zod.def);
	if (!def || params?.parent) cl._zod.parent = inst;
	return cl;
}
function normalizeParams(_params) {
	const params = _params;
	if (!params) return {};
	if (typeof params === "string") return { error: () => params };
	if (params?.message !== void 0) {
		if (params?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
		params.error = params.message;
	}
	delete params.message;
	if (typeof params.error === "string") return {
		...params,
		error: () => params.error
	};
	return params;
}
function stringifyPrimitive(value) {
	if (typeof value === "bigint") return value.toString() + "n";
	if (typeof value === "string") return `"${value}"`;
	return `${value}`;
}
function optionalKeys(shape) {
	return Object.keys(shape).filter((k) => {
		return shape[k]._zod.optin !== void 0 && shape[k]._zod.optout === "optional";
	});
}
var NUMBER_FORMAT_RANGES = /*@__PURE__*/ (() => ({
	safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
	int32: [-2147483648, 2147483647],
	uint32: [0, 4294967295],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
	const newShape = {};
	mirrorShape(newShape, schema, maskedKeys(schema, mask));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function maskedKeys(schema, mask) {
	const raw = sourceShape(schema);
	const keys = [];
	for (const key of Reflect.ownKeys(mask)) {
		if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) throw new Error(`Unrecognized key: "${String(key)}"`);
		if (mask[key]) keys.push(key);
	}
	return keys;
}
function omit(schema, mask) {
	const currDef = schema._zod.def;
	const checks = currDef.checks;
	if (checks && checks.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
	const omitted = new Set(maskedKeys(schema, mask));
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
	return clone(schema, mergeDefs(currDef, {
		shape: newShape,
		checks: []
	}));
}
function extend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to extend: expected a plain object");
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) {
		const existingShape = sourceShape(schema);
		for (const key of Reflect.ownKeys(shape)) if (Object.getOwnPropertyDescriptor(existingShape, key) !== void 0) throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
	mirrorProps(newShape, shape);
	return newShape;
}
function safeExtend(schema, shape) {
	if (!isPlainObject(shape)) throw new Error("Invalid input to safeExtend: expected a plain object");
	return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
	if (!b?._zod?.def) throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (a._zod.def.checks?.length) throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	const newShape = {};
	mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
	mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
	return clone(a, mergeDefs(a._zod.def, {
		shape: newShape,
		get catchall() {
			return b._zod.def.catchall;
		},
		checks: b._zod.def.checks ?? []
	}));
}
function partial(Class, schema, mask, name = "partial") {
	const checks = schema._zod.def.checks;
	if (checks && checks.length > 0) throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({
		type: "optional",
		innerType: value
	})));
	return clone(schema, mergeDefs(schema._zod.def, {
		shape: newShape,
		checks: []
	}));
}
function required(Class, schema, mask) {
	const selected = mask ? new Set(maskedKeys(schema, mask)) : void 0;
	const newShape = {};
	mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({
		type: "nonoptional",
		innerType: value
	}));
	return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue !== true) return true;
	return false;
}
function explicitlyAborted(x, startIndex = 0) {
	if (x.aborted === true) return true;
	for (let i = startIndex; i < x.issues.length; i++) if (x.issues[i]?.continue === false) return true;
	return false;
}
function prefixIssues(path, issues) {
	return issues.map((iss) => {
		var _a;
		(_a = iss).path ?? (_a.path = []);
		iss.path.unshift(path);
		return iss;
	});
}
function unwrapMessage(message) {
	return typeof message === "string" ? message : message?.message;
}
function attachSchema(issues, start, inst) {
	var _a;
	for (let i = start; i < issues.length; i++) (_a = issues[i]).schema ?? (_a.schema = inst);
}
function finalizeIssue(iss, ctx, config) {
	var _a;
	const traits = iss.inst?._zod?.traits;
	if (traits?.has("$ZodType")) {
		if (traits.has("$ZodCheck")) (_a = iss).schema ?? (_a.schema = iss.inst);
		else iss.schema = iss.inst;
	}
	const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : void 0;
	const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
	const full = {};
	for (const k of Object.keys(iss)) {
		if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__") continue;
		full[k] = iss[k];
	}
	full.path ?? (full.path = []);
	full.message = message;
	if (ctx?.reportInput) full.input = iss.input;
	return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
	const units = str.length;
	if (!highSurrogate.test(str)) return units;
	let count = units;
	for (let i = 0; i < units - 1; i++) if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
		count--;
		i++;
	}
	return count;
}
function getLengthableOrigin(input) {
	if (Array.isArray(input)) return "array";
	if (typeof input === "string") return "string";
	return "unknown";
}
function parsedType(data) {
	const t = typeof data;
	switch (t) {
		case "number": return Number.isNaN(data) ? "nan" : "number";
		case "object": {
			if (data === null) return "null";
			if (Array.isArray(data)) return "array";
			const obj = data;
			if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) return obj.constructor.name;
		}
	}
	return t;
}
function issue(...args) {
	const [iss, input, inst] = args;
	if (typeof iss === "string") return {
		message: iss,
		code: "custom",
		input,
		inst
	};
	return { ...iss };
}
/**
* Installs a trait's members on its prototype. Each value builds that member for the instance on first read; the built value shadows the accessor as an own property, so a detached `const { parse } = schema` keeps working.
*
* Call this from a `proto` initializer, which runs once per prototype — never per instance.
*/
function members(proto, table) {
	for (const key in table) {
		const desc = Object.getOwnPropertyDescriptor(table, key);
		if (desc.get) Object.defineProperty(proto, key, {
			...desc,
			enumerable: false
		});
		else defineBound(proto, key, desc.value);
	}
}
/** Shadows a prototype member with an own value, so a getter that builds from the instance runs once. */
function own(inst, key, value, enumerable = true) {
	Object.defineProperty(inst, key, {
		configurable: true,
		writable: true,
		enumerable,
		value
	});
	return value;
}
/** Like {@link own}, for a member that was never an own data property and has to stay out of `Object.keys`. */
function hide(inst, key, value) {
	return own(inst, key, value, false);
}
/** Adds members a table derives from the instance: each builds on first read and shadows as own data, and assignment shadows the same way, as when these were own properties. */
function derived(computes, table) {
	for (const key in computes) {
		const compute = computes[key];
		Object.defineProperty(table, key, {
			configurable: true,
			enumerable: true,
			get() {
				return own(this, key, compute(this));
			},
			set(value) {
				own(this, key, value);
			}
		});
	}
	return table;
}
function defineBound(proto, key, fn) {
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			return this == null ? fn : own(this, key, fn.bind(this));
		},
		set(value) {
			own(this, key, value);
		}
	});
}
/** Returns the prototype to install on, or `undefined` if this group is already installed on it. */
function claim(inst, sentinel) {
	const proto = Object.getPrototypeOf(inst);
	return sentinel in proto ? void 0 : proto;
}
var installing;
var broke = false;
var breaker = {
	configurable: true,
	get() {
		broke = true;
	}
};
/**
* Installs a lazily-derived internal on the `_zod` prototype of `inst`'s
* constructor, computed from the internals object itself and cached there on
* first read. One accessor per constructor rather than one per instance.
*/
function defineLazyInternal(inst, key, compute) {
	const proto = Object.getPrototypeOf(inst._zod);
	if (key in proto && installing !== inst._zod) {
		installing = void 0;
		return;
	}
	installing = inst._zod;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			Object.defineProperty(this, key, breaker);
			const outer = broke;
			broke = false;
			try {
				const value = compute(this);
				if (broke) delete this[key];
				else Object.defineProperty(this, key, {
					configurable: true,
					writable: true,
					value
				});
				broke = broke || outer;
				return value;
			} catch (err) {
				delete this[key];
				broke = broke || outer;
				throw err;
			}
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				value
			});
		}
	});
}
/**
* Installs `key` on `inst`'s prototype, computed by `make` on first read and cached there as an own
* data property. One accessor per constructor rather than one per instance, because an own accessor
* puts every instance after the first into v8 dictionary mode. The key doubles as the sentinel.
*/
function installLazyProp(inst, key, make, enumerable) {
	const proto = claim(inst, key);
	if (!proto) return;
	Object.defineProperty(proto, key, {
		configurable: true,
		get() {
			const desc = {
				configurable: true,
				writable: true,
				enumerable,
				value: void 0
			};
			Object.defineProperty(this, key, desc);
			desc.value = make(this);
			Object.defineProperty(this, key, desc);
			return desc.value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				configurable: true,
				writable: true,
				enumerable,
				value
			});
		}
	});
}
/** Marks the thunk `_catch` synthesises for a constant catch value. `Function.length` cannot tell that thunk from a user callback — rest and defaulted parameters both report arity 0 — and a user callback reads `ctx.error`, whose issues only finalize correctly against the caller's per-parse error map. Provenance can say what arity cannot. A plain string key rather than `Symbol.for`, whose call at module scope no bundler can prove pure — the same shape that anchored `urlCanParse` into every build. */
var CONSTANT_CATCH = "~constantCatch";
/** Wraps a constant catch value in a thunk tagged with {@link CONSTANT_CATCH}. */
function constantCatch(value) {
	const fn = () => value;
	fn[CONSTANT_CATCH] = true;
	return fn;
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/core.js
var _a$1;
var _zodDesc = {
	value: void 0,
	enumerable: false
};
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
	const E = _E;
	if (E) {
		const saved = E.stackTraceLimit;
		if (typeof saved === "number") {
			try {
				E.stackTraceLimit = 0;
			} catch {
				_E = null;
				return new Definition();
			}
			try {
				return new Definition();
			} finally {
				E.stackTraceLimit = saved;
			}
		}
	}
	return new Definition();
}
function $constructor(name, initializer, proto, params) {
	const zodProto = {};
	function Internals(def) {
		this.def = def;
		this.constr = _;
		this.traits = /* @__PURE__ */ new Set();
	}
	Internals.prototype = zodProto;
	const protoMembers = proto;
	const initialized = protoMembers && /* @__PURE__ */ new WeakSet();
	function init(inst, def) {
		if (!inst._zod) {
			_zodDesc.value = new Internals(def);
			try {
				Object.defineProperty(inst, "_zod", _zodDesc);
			} finally {
				_zodDesc.value = void 0;
			}
		} else if (inst._zod.traits.has(name)) return;
		inst._zod.traits.add(name);
		initializer(inst, def);
		if (initialized) {
			const own = Object.getPrototypeOf(inst);
			const ctorProto = inst._zod.constr.prototype;
			let up = own;
			while (up && up !== ctorProto) up = Object.getPrototypeOf(up);
			const target = up ?? own;
			if (!initialized.has(target)) {
				initialized.add(target);
				members(target, protoMembers);
			}
		}
		const proto = _.prototype;
		for (const k in proto) {
			if (!Object.prototype.hasOwnProperty.call(proto, k)) continue;
			if (!(k in inst)) inst[k] = proto[k].bind(inst);
		}
	}
	const Parent = params?.Parent ?? Object;
	class Definition extends Parent {}
	Object.defineProperty(Definition, "name", { value: name });
	function _(def) {
		const inst = params?.Parent ? newError(Definition) : this;
		init(inst, def);
		const deferred = inst._zod.deferred;
		if (deferred) {
			for (const fn of deferred) fn();
			inst._zod.deferred = void 0;
		}
		const pp = globalThis.__zod_globalConfig?.postProcessor;
		if (pp) pp(inst);
		return inst;
	}
	Object.defineProperty(_, "init", { value: init });
	Object.defineProperty(_, Symbol.hasInstance, { value: (inst) => {
		if (params?.Parent && inst instanceof params.Parent) return true;
		return inst?._zod?.traits?.has(name);
	} });
	Object.defineProperty(_, "name", { value: name });
	return _;
}
var $ZodAsyncError = class extends Error {
	constructor() {
		super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
	}
};
var $ZodEncodeError = class extends Error {
	constructor(name) {
		super(`Encountered unidirectional transform during encode: ${name}`);
		this.name = "ZodEncodeError";
	}
};
(_a$1 = globalThis).__zod_globalConfig ?? (_a$1.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
	if (newConfig) Object.assign(globalConfig, newConfig);
	return globalConfig;
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/errors.js
function _getMessage() {
	const internals = this._zod;
	internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
	return internals.message;
}
function _setMessage(value) {
	this._zod.message = value;
}
var _messageDesc = {
	get: _getMessage,
	set: _setMessage,
	enumerable: true,
	configurable: true
};
var _issuesDesc = {
	value: void 0,
	enumerable: false
};
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer$1 = (inst, def) => {
	inst.name = "$ZodError";
	_issuesDesc.value = def;
	Object.defineProperty(inst, "issues", _issuesDesc);
	_issuesDesc.value = void 0;
	Object.defineProperty(inst, "message", _messageDesc);
	const proto = Object.getPrototypeOf(inst);
	if (!_installedToString.has(proto)) {
		_installedToString.add(proto);
		Object.defineProperty(proto, "toString", {
			configurable: true,
			enumerable: false,
			get() {
				const value = () => this.message;
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
				return value;
			},
			set(value) {
				Object.defineProperty(this, "toString", {
					value,
					configurable: true,
					writable: true
				});
			}
		});
	}
};
var $ZodError = $constructor("$ZodError", initializer$1);
$constructor("$ZodError", initializer$1, void 0, { Parent: Error });
/** Get-or-create `obj[key]` as an own data property. A path segment naming an inherited member
* ("toString", "constructor") would otherwise read through to the prototype, and assigning
* "__proto__" would hit the setter instead of creating a key. */
function node(obj, key, make) {
	if (!Object.prototype.hasOwnProperty.call(obj, key)) {
		if (key === "__proto__") Object.defineProperty(obj, key, {
			value: make(),
			writable: true,
			enumerable: true,
			configurable: true
		});
		else obj[key] = make();
	}
	return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
	const fieldErrors = {};
	const formErrors = [];
	for (const sub of error.issues) if (sub.path.length > 0) node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
	else formErrors.push(mapper(sub));
	return {
		formErrors,
		fieldErrors
	};
}
function formatError(error, mapper = (issue) => issue.message) {
	const fieldErrors = { _errors: [] };
	const processError = (error, path = []) => {
		for (const issue of error.issues) if (issue.code === "invalid_union" && issue.errors.length) issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
		else if (issue.code === "invalid_key") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else if (issue.code === "invalid_element") processError({ issues: issue.issues }, [...path, ...issue.path]);
		else {
			const fullpath = [...path, ...issue.path];
			if (fullpath.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < fullpath.length) {
					const el = fullpath[i];
					const terminal = i === fullpath.length - 1;
					if (el === "_errors") {
						if (terminal) curr._errors.push(mapper(issue));
						i++;
						continue;
					}
					if (!Object.prototype.hasOwnProperty.call(curr, el)) Object.defineProperty(curr, el, {
						value: { _errors: [] },
						enumerable: true,
						writable: true,
						configurable: true
					});
					const node = curr[el];
					if (terminal) node._errors.push(mapper(issue));
					curr = node;
					i++;
				}
			}
		}
	};
	processError(error);
	return fieldErrors;
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
	return {
		callee: params?.callee ?? callee,
		Err: params?.Err
	};
}
var _parse = (_Err) => {
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: false
		} : { async: false };
		const result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) throw new $ZodAsyncError();
		if (result.issues.length) {
			const e = new ((_params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, _params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var _parseAsync = (_Err) => {
	const fn = async (schema, value, _ctx, params) => {
		const ctx = _ctx ? {
			..._ctx,
			async: true
		} : { async: true };
		let result = schema._zod.run({
			value,
			issues: []
		}, ctx);
		if (result instanceof Promise) result = await result;
		if (result.issues.length) {
			const e = new ((params?.Err) ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
			captureStackTrace(e, params?.callee ?? fn);
			throw e;
		}
		return result.value;
	};
	return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: false
	} : { async: false };
	const result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
function failure(Err, issues, ctx) {
	let error;
	return {
		success: false,
		get error() {
			if (!error) {
				error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
				issues = void 0;
				ctx = void 0;
			}
			return error;
		},
		set error(e) {
			error = e;
			issues = void 0;
			ctx = void 0;
		}
	};
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true
	} : { async: true };
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length ? failure(_Err, result.issues, ctx) : {
		success: true,
		data: result.value
	};
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = ((schema, value, _ctx) => {
	const validator = schema._zod.bag.validator;
	if (validator !== void 0) {
		if (validator(value) !== COMPILE_INVALID) return true;
		if (validator.definite === true && _ctx === void 0) return false;
	}
	return validateFallback(schema, value, _ctx);
});
function validateFallback(schema, value, _ctx) {
	const ctx = _ctx ? {
		..._ctx,
		async: false,
		abortEarly: true
	} : {
		async: false,
		abortEarly: true
	};
	const fallbackRun = schema._zod.bag.fallbackRun;
	let result;
	if (fallbackRun) {
		ctx[COMPILE_FALLBACK] = true;
		result = fallbackRun({
			value,
			issues: []
		}, ctx);
	} else result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) throw new $ZodAsyncError();
	return result.issues.length === 0;
}
var validateAsync$1 = async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		async: true,
		abortEarly: true
	} : {
		async: true,
		abortEarly: true
	};
	let result = schema._zod.run({
		value,
		issues: []
	}, ctx);
	if (result instanceof Promise) result = await result;
	return result.issues.length === 0;
};
var _encode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return parse(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _decode = (_Err) => {
	const parse = _parse(_Err);
	const fn = (schema, value, _ctx, _params) => {
		return parse(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _encodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		const ctx = _ctx ? {
			..._ctx,
			direction: "backward"
		} : { direction: "backward" };
		return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _decodeAsync = (_Err) => {
	const parseAsync = _parseAsync(_Err);
	const fn = async (schema, value, _ctx, _params) => {
		return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
	};
	return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
	return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
	const ctx = _ctx ? {
		..._ctx,
		direction: "backward"
	} : { direction: "backward" };
	return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
	return _safeParseAsync(_Err)(schema, value, _ctx);
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/regexes.js
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
	return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
/** ISO 8601-1 duration regex. Does not support the 8601-2 extensions like negative durations or fractional/negative components. */
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
/** A regex for any UUID-like identifier: 8-4-4-4-12 hex pattern */
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
/** Returns a regex for validating an RFC 9562/4122 UUID.
*
* @param version Optionally specify a version 1-8. If no version is specified, all versions are supported. */
var uuid = (version) => {
	if (!version) return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
	return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
/** Practical email validation */
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji$1 = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
	return new RegExp(_emoji$1, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
/** Anchors a pattern source. The interpolation lives here rather than at the call site because
* esbuild will not drop a `@__PURE__` call whose own argument interpolates a variable, but it
* will drop `anchor(dateSource)`. Keeping it inline pinned `date` into every bundle. */
function anchor(source) {
	return new RegExp(`^${source}$`);
}
var date = /*@__PURE__*/ anchor(dateSource);
function timeSource(args) {
	const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
	return typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function time(args) {
	return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
	const opts = ["Z"];
	if (args.offset) opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
	const qualified = `${timeSource({
		precision: args.precision,
		seconds: true
	})}(?:${opts.join("|")})`;
	const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
	return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var number$1 = /^-?\d+(?:\.\d+)?$/;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/checks.js
var $ZodCheck = /*@__PURE__*/ $constructor("$ZodCheck", (inst, def) => {
	var _a;
	inst._zod ?? (inst._zod = {});
	inst._zod.def = def;
	(_a = inst._zod).onattach ?? (_a.onattach = []);
});
/** Default `when` for length-based checks: run only on non-nullish values with a `length`. */
var _whenHasLength = (payload) => {
	const val = payload.value;
	return !nullish(val) && val.length !== void 0;
};
var numericOriginMap = {
	number: "number",
	bigint: "bigint",
	object: "date"
};
var $ZodCheckLessThan = /*@__PURE__*/ $constructor("$ZodCheckLessThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value <= def.value : payload.value < def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_big",
			maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckGreaterThan = /*@__PURE__*/ $constructor("$ZodCheckGreaterThan", (inst, def) => {
	$ZodCheck.init(inst, def);
	const origin = numericOriginMap[typeof def.value];
	inst._zod.check = (payload) => {
		if (def.inclusive ? payload.value >= def.value : payload.value > def.value) return;
		payload.issues.push({
			origin: numericOriginMap[typeof payload.value] ?? origin,
			code: "too_small",
			minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
			input: payload.value,
			inclusive: def.inclusive,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMultipleOf = /*@__PURE__*/ $constructor("$ZodCheckMultipleOf", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		if (typeof payload.value !== typeof def.value) throw new Error("Cannot mix number and bigint in multiple_of check.");
		if (typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder$1(payload.value, def.value) === 0) return;
		payload.issues.push({
			origin: typeof payload.value,
			code: "not_multiple_of",
			divisor: def.value,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckNumberFormat = /*@__PURE__*/ $constructor("$ZodCheckNumberFormat", (inst, def) => {
	$ZodCheck.init(inst, def);
	def.format = def.format || "float64";
	const isInt = def.format?.includes("int");
	const origin = isInt ? "int" : "number";
	const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
	inst._zod.check = (payload) => {
		const input = payload.value;
		if (isInt) {
			if (!Number.isInteger(input)) {
				payload.issues.push({
					expected: origin,
					format: def.format,
					code: "invalid_type",
					continue: false,
					input,
					inst
				});
				return;
			}
			if (!Number.isSafeInteger(input)) {
				if (input > 0) payload.issues.push({
					input,
					code: "too_big",
					maximum: Number.MAX_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				else payload.issues.push({
					input,
					code: "too_small",
					minimum: Number.MIN_SAFE_INTEGER,
					note: "Integers must be within the safe integer range.",
					inst,
					origin,
					inclusive: true,
					continue: !def.abort
				});
				return;
			}
		}
		if (input < minimum) payload.issues.push({
			origin: "number",
			input,
			code: "too_small",
			minimum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
		if (input > maximum) payload.issues.push({
			origin: "number",
			input,
			code: "too_big",
			maximum,
			inclusive: true,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMaxLength = /*@__PURE__*/ $constructor("$ZodCheckMaxLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units > def.maximum ? codePointLength(input) : units) <= def.maximum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_big",
			maximum: def.maximum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckMinLength = /*@__PURE__*/ $constructor("$ZodCheckMinLength", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		if ((typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units) >= def.minimum) return;
		const origin = getLengthableOrigin(input);
		payload.issues.push({
			origin,
			code: "too_small",
			minimum: def.minimum,
			inclusive: true,
			input,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckLengthEquals = /*@__PURE__*/ $constructor("$ZodCheckLengthEquals", (inst, def) => {
	var _a;
	$ZodCheck.init(inst, def);
	(_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
	inst._zod.check = (payload) => {
		const input = payload.value;
		const units = input.length;
		const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
		if (length === def.length) return;
		const origin = getLengthableOrigin(input);
		const tooBig = length > def.length;
		payload.issues.push({
			origin,
			...tooBig ? {
				code: "too_big",
				maximum: def.length
			} : {
				code: "too_small",
				minimum: def.length
			},
			inclusive: true,
			exact: true,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckStringFormat = /*@__PURE__*/ $constructor("$ZodCheckStringFormat", (inst, def) => {
	var _a, _b;
	$ZodCheck.init(inst, def);
	if (def.pattern) (_a = inst._zod).check ?? (_a.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: def.format,
			input: payload.value,
			...def.pattern ? { pattern: def.pattern.toString() } : {},
			inst,
			continue: !def.abort
		});
	});
	else (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /*@__PURE__*/ $constructor("$ZodCheckRegex", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		def.pattern.lastIndex = 0;
		if (def.pattern.test(payload.value)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: payload.value,
			pattern: def.pattern.toString(),
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckLowerCase = /*@__PURE__*/ $constructor("$ZodCheckLowerCase", (inst, def) => {
	def.pattern ?? (def.pattern = lowercase);
	$ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /*@__PURE__*/ $constructor("$ZodCheckUpperCase", (inst, def) => {
	def.pattern ?? (def.pattern = uppercase);
	$ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /*@__PURE__*/ $constructor("$ZodCheckIncludes", (inst, def) => {
	$ZodCheck.init(inst, def);
	const escapedRegex = escapeRegex$1(def.includes);
	def.pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
	inst._zod.check = (payload) => {
		if (payload.value.includes(def.includes, def.position)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: def.includes,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckStartsWith = /*@__PURE__*/ $constructor("$ZodCheckStartsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`^${escapeRegex$1(def.prefix)}.*`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.startsWith(def.prefix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: def.prefix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckEndsWith = /*@__PURE__*/ $constructor("$ZodCheckEndsWith", (inst, def) => {
	$ZodCheck.init(inst, def);
	const pattern = new RegExp(`.*${escapeRegex$1(def.suffix)}$`);
	def.pattern ?? (def.pattern = pattern);
	inst._zod.check = (payload) => {
		if (payload.value.endsWith(def.suffix)) return;
		payload.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: def.suffix,
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCheckOverwrite = /*@__PURE__*/ $constructor("$ZodCheckOverwrite", (inst, def) => {
	$ZodCheck.init(inst, def);
	inst._zod.check = (payload) => {
		payload.value = def.tx(payload.value);
	};
});
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/doc.js
var Doc = class {
	constructor(args = [], closed = {}) {
		this.content = [];
		this.indent = 0;
		this.args = args;
		this.closed = closed;
	}
	indented(fn) {
		this.indent += 1;
		try {
			fn(this);
		} finally {
			this.indent -= 1;
		}
	}
	write(arg) {
		if (typeof arg === "function") {
			arg(this, { execution: "sync" });
			arg(this, { execution: "async" });
			return;
		}
		const lines = arg.split("\n").filter((x) => x);
		const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
		const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
		for (const line of dedented) this.content.push(line);
	}
	compile() {
		const F = Function;
		const content = this?.content ?? [``];
		return new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${content.join("\n")}\n};`)(...Object.values(this.closed));
	}
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/versions.js
var version = {
	major: 4,
	minor: 6,
	patch: 5
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/schemas.js
var $ZodType = /*@__PURE__*/ $constructor("$ZodType", (inst, def) => {
	var _a;
	inst ?? (inst = {});
	inst._zod.def = def;
	inst._zod.bag = inst._zod.bag || {};
	inst._zod.version = version;
	const defChecks = inst._zod.def.checks;
	const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
	for (const ch of checks) for (const fn of ch._zod.onattach) fn(inst);
	if (checks.length === 0) {
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred?.push(() => {
			inst._zod.run = inst._zod.parse;
		});
	} else {
		const runChecks = (payload, checks, ctx) => {
			if (payload.memo) return payload;
			let isAborted = aborted(payload);
			let asyncResult;
			for (const ch of checks) {
				if (ch._zod.def.when) {
					if (explicitlyAborted(payload)) continue;
					if (!ch._zod.def.when(payload)) continue;
				} else if (isAborted) continue;
				const currLen = payload.issues.length;
				const _ = ch._zod.check(payload);
				if (_ instanceof Promise && ctx?.async === false) throw new $ZodAsyncError();
				if (asyncResult || _ instanceof Promise) asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
					await _;
					if (payload.issues.length === currLen) return;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				});
				else {
					if (payload.issues.length === currLen) continue;
					attachSchema(payload.issues, currLen, inst);
					if (!isAborted) isAborted = aborted(payload, currLen);
				}
			}
			if (asyncResult) return asyncResult.then(() => {
				return payload;
			});
			return payload;
		};
		const handleCanaryResult = (canary, payload, ctx) => {
			if (aborted(canary)) {
				canary.aborted = true;
				return canary;
			}
			const checkResult = runChecks(payload, checks, ctx);
			if (checkResult instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
			}
			return inst._zod.parse(checkResult, ctx);
		};
		inst._zod.run = (payload, ctx) => {
			if (ctx.skipChecks) return inst._zod.parse(payload, ctx);
			if (ctx.direction === "backward") {
				const canary = inst._zod.parse({
					value: payload.value,
					issues: []
				}, {
					...ctx,
					skipChecks: true
				});
				if (canary instanceof Promise) return canary.then((canary) => {
					return handleCanaryResult(canary, payload, ctx);
				});
				return handleCanaryResult(canary, payload, ctx);
			}
			const result = inst._zod.parse(payload, ctx);
			if (result instanceof Promise) {
				if (ctx.async === false) throw new $ZodAsyncError();
				return result.then((result) => runChecks(result, checks, ctx));
			}
			return runChecks(result, checks, ctx);
		};
	}
}, {
	get "~standard"() {
		return hide(this, "~standard", standardProps(this));
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	}
});
/** The Standard Schema surface for `inst`. Shared so wrappers can extend it without forcing it. */
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync(inst, value) {
	const ctx = { async: true };
	return toStandardResult(await inst._zod.run({
		value,
		issues: []
	}, ctx), ctx);
}
function standardProps(inst) {
	return {
		validate: (value) => {
			const ctx = { async: false };
			try {
				const r = inst._zod.run({
					value,
					issues: []
				}, ctx);
				if (!(r instanceof Promise)) return toStandardResult(r, ctx);
			} catch (_) {}
			return validateAsync(inst, value);
		},
		vendor: "zod",
		version: 1
	};
}
var $ZodString = /*@__PURE__*/ $constructor("$ZodString", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = def.pattern ?? anyString;
	inst._zod.parse = (payload, _) => {
		if (def.coerce) try {
			payload.value = String(payload.value);
		} catch (_) {}
		if (typeof payload.value === "string") return payload;
		payload.issues.push({
			expected: "string",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
var $ZodStringFormat = /*@__PURE__*/ $constructor("$ZodStringFormat", (inst, def) => {
	$ZodCheckStringFormat.init(inst, def);
	$ZodString.init(inst, def);
});
var $ZodGUID = /*@__PURE__*/ $constructor("$ZodGUID", (inst, def) => {
	def.pattern ?? (def.pattern = guid);
	$ZodStringFormat.init(inst, def);
});
var $ZodUUID = /*@__PURE__*/ $constructor("$ZodUUID", (inst, def) => {
	if (def.version) {
		const v = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[def.version];
		if (v === void 0) throw new Error(`Invalid UUID version: "${def.version}"`);
		def.pattern ?? (def.pattern = uuid(v));
	} else def.pattern ?? (def.pattern = uuid());
	$ZodStringFormat.init(inst, def);
});
var $ZodEmail = /*@__PURE__*/ $constructor("$ZodEmail", (inst, def) => {
	def.pattern ?? (def.pattern = email);
	$ZodStringFormat.init(inst, def);
});
function canParseURL(input) {
	try {
		if (typeof URL !== "undefined" && typeof URL.canParse === "function") return URL.canParse(input);
		new URL(input);
		return true;
	} catch {
		return false;
	}
}
function validateURL(trimmed, def) {
	if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) return canParseURL(trimmed) || 2;
	return parseURLObject(trimmed, def);
}
/** Parses a URL while preserving the non-normalizing HTTP guard. */
function parseURLObject(trimmed, def) {
	if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) return 1;
	try {
		if (typeof URL !== "undefined") {
			const URLStatic = URL;
			if (typeof URLStatic.parse === "function") return URLStatic.parse(trimmed) ?? 2;
		}
		return new URL(trimmed);
	} catch {
		return 2;
	}
}
var asciiTabOrNewline = /[\t\n\r]/g;
/** The URL parser deletes every ASCII tab, LF and CR from its input before it parses, so `new URL("https://exa\nmple.com")` reports on `example.com`. Applying the same deletion to the returned value closes the half of that divergence which can move the host; the parser's other rewrite, stripping C0 controls at the edges, cannot. */
function stripTabAndNewline(value) {
	return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
	hostname.lastIndex = 0;
	return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
	protocol.lastIndex = 0;
	return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /*@__PURE__*/ $constructor("$ZodURL", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		try {
			const trimmed = payload.value.trim();
			const url = validateURL(trimmed, def);
			if (url === 1) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === 2) {
				payload.issues.push({
					code: "invalid_format",
					format: "url",
					input: payload.value,
					inst,
					continue: !def.abort
				});
				return;
			}
			if (url === true) {
				payload.value = stripTabAndNewline(trimmed);
				return;
			}
			if (def.hostname && !urlHostnameOk(url, def.hostname)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: def.hostname.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			if (def.protocol && !urlProtocolOk(url, def.protocol)) payload.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: def.protocol.source,
				input: payload.value,
				inst,
				continue: !def.abort
			});
			payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
			return;
		} catch (_) {
			payload.issues.push({
				code: "invalid_format",
				format: "url",
				input: payload.value,
				inst,
				continue: !def.abort
			});
		}
	};
});
var $ZodEmoji = /*@__PURE__*/ $constructor("$ZodEmoji", (inst, def) => {
	def.pattern ?? (def.pattern = emoji());
	$ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /*@__PURE__*/ $constructor("$ZodNanoID", (inst, def) => {
	if (def.length !== void 0 && (!Number.isInteger(def.length) || def.length < 1)) throw new Error(`Invalid nanoid length: ${def.length}`);
	def.pattern ?? (def.pattern = def.length === void 0 ? nanoid : nanoidOfLength(def.length));
	$ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link $ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var $ZodCUID = /*@__PURE__*/ $constructor("$ZodCUID", (inst, def) => {
	def.pattern ?? (def.pattern = cuid);
	$ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /*@__PURE__*/ $constructor("$ZodCUID2", (inst, def) => {
	def.pattern ?? (def.pattern = cuid2);
	$ZodStringFormat.init(inst, def);
});
var $ZodULID = /*@__PURE__*/ $constructor("$ZodULID", (inst, def) => {
	def.pattern ?? (def.pattern = ulid);
	$ZodStringFormat.init(inst, def);
});
var $ZodXID = /*@__PURE__*/ $constructor("$ZodXID", (inst, def) => {
	def.pattern ?? (def.pattern = xid);
	$ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /*@__PURE__*/ $constructor("$ZodKSUID", (inst, def) => {
	def.pattern ?? (def.pattern = ksuid);
	$ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /*@__PURE__*/ $constructor("$ZodISODateTime", (inst, def) => {
	def.pattern ?? (def.pattern = datetime(def));
	$ZodStringFormat.init(inst, def);
});
var $ZodISODate = /*@__PURE__*/ $constructor("$ZodISODate", (inst, def) => {
	def.pattern ?? (def.pattern = date);
	$ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /*@__PURE__*/ $constructor("$ZodISOTime", (inst, def) => {
	def.pattern ?? (def.pattern = time(def));
	$ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /*@__PURE__*/ $constructor("$ZodISODuration", (inst, def) => {
	def.pattern ?? (def.pattern = duration);
	$ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /*@__PURE__*/ $constructor("$ZodIPv4", (inst, def) => {
	def.pattern ?? (def.pattern = ipv4);
	$ZodStringFormat.init(inst, def);
});
/** An IPv6 address is written with hex digits, colons and dots, and nothing else. The guard is what makes the check below an IPv6 check: `new URL("http://[...]")` parses an authority, not an address, so `@` and `\` re-delimit it and `"::@1\\"` validates against the host `0.0.0.1`. The URL parser also deletes ASCII tab, LF and CR rather than failing, which is how `"::1\n"` validated as `::1`. */
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
	if (!ipv6Alphabet.test(value)) return false;
	return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /*@__PURE__*/ $constructor("$ZodIPv6", (inst, def) => {
	def.pattern ?? (def.pattern = ipv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidIPv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodCIDRv4 = /*@__PURE__*/ $constructor("$ZodCIDRv4", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv4);
	$ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
	const parts = value.split("/");
	if (parts.length !== 2) return false;
	const [address, prefix] = parts;
	if (!prefix) return false;
	const prefixNum = Number(prefix);
	if (`${prefixNum}` !== prefix) return false;
	if (prefixNum < 0 || prefixNum > 128) return false;
	return isValidIPv6(address);
}
var $ZodCIDRv6 = /*@__PURE__*/ $constructor("$ZodCIDRv6", (inst, def) => {
	def.pattern ?? (def.pattern = cidrv6);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (!isValidCIDRv6(payload.value)) payload.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
function isValidBase64(data) {
	if (data === "") return true;
	if (/\s/.test(data)) return false;
	if (data.length % 4 !== 0) return false;
	try {
		atob(data);
		return true;
	} catch {
		return false;
	}
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /*@__PURE__*/ $constructor("$ZodBase64", (inst, def) => {
	def.pattern ?? (def.pattern = base64Charset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
	if (!base64urlCharset.test(data)) return false;
	const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
	return isValidBase64(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}
var $ZodBase64URL = /*@__PURE__*/ $constructor("$ZodBase64URL", (inst, def) => {
	def.pattern ?? (def.pattern = base64urlCharset);
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidBase64URL(payload.value)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodE164 = /*@__PURE__*/ $constructor("$ZodE164", (inst, def) => {
	def.pattern ?? (def.pattern = e164);
	$ZodStringFormat.init(inst, def);
});
function isValidJWT$1(token, algorithm = null) {
	try {
		const tokensParts = token.split(".");
		if (tokensParts.length !== 3) return false;
		const [header] = tokensParts;
		if (!header) return false;
		const parsedHeader = JSON.parse(atob(header));
		if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT") return false;
		if (!parsedHeader.alg) return false;
		if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm)) return false;
		return true;
	} catch {
		return false;
	}
}
var $ZodJWT = /*@__PURE__*/ $constructor("$ZodJWT", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	inst._zod.check = (payload) => {
		if (isValidJWT$1(payload.value, def.alg)) return;
		payload.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: payload.value,
			inst,
			continue: !def.abort
		});
	};
});
var $ZodNumber = /*@__PURE__*/ $constructor("$ZodNumber", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.pattern = number$1;
	inst._zod.parse = (payload, _ctx) => {
		if (def.coerce) try {
			payload.value = Number(payload.value);
		} catch (_) {}
		const input = payload.value;
		if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) return payload;
		const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : void 0 : void 0;
		payload.issues.push({
			expected: "number",
			code: "invalid_type",
			input,
			inst,
			...received ? { received } : {}
		});
		return payload;
	};
});
var $ZodNumberFormat = /*@__PURE__*/ $constructor("$ZodNumberFormat", (inst, def) => {
	$ZodCheckNumberFormat.init(inst, def);
	$ZodNumber.init(inst, def);
});
var $ZodUnknown = /*@__PURE__*/ $constructor("$ZodUnknown", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload) => payload;
});
var $ZodNever = /*@__PURE__*/ $constructor("$ZodNever", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _ctx) => {
		payload.issues.push({
			expected: "never",
			code: "invalid_type",
			input: payload.value,
			inst
		});
		return payload;
	};
});
function handleArrayResult(result, final, index) {
	if (result.issues.length) final.issues.push(...prefixIssues(index, result.issues));
	final.value[index] = result.value;
}
var $ZodArray = /*@__PURE__*/ $constructor("$ZodArray", (inst, def) => {
	$ZodType.init(inst, def);
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		if (!Array.isArray(input)) {
			payload.issues.push({
				expected: "array",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
		const proms = [];
		const abortEarly = ctx?.abortEarly;
		for (let i = 0; i < input.length; i++) {
			const item = input[i];
			const result = def.element._zod.run({
				value: item,
				issues: []
			}, ctx);
			if (result instanceof Promise) proms.push(result.then((result) => handleArrayResult(result, payload, i)));
			else {
				handleArrayResult(result, payload, i);
				if (abortEarly && result.issues.length !== 0 && aborted(result)) break;
			}
		}
		if (proms.length) return Promise.all(proms).then(() => payload);
		return payload;
	};
});
function handlePropertyResult(result, final, key, input, optin, optout) {
	const isPresent = key in input;
	const isOptionalOut = optout === "optional";
	if (!isPresent && isOptionalOut && optin === "optional") return;
	if (result.issues.length) {
		if (optin !== void 0 && isOptionalOut && !isPresent) return;
		final.issues.push(...prefixIssues(key, result.issues));
	}
	if (!isPresent && optin === void 0) {
		if (!result.issues.length) final.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [key]
		});
		return;
	}
	if (result.value === void 0) {
		if (isPresent || optin === "defaulted" && !isOptionalOut) final.value[key] = void 0;
	} else final.value[key] = result.value;
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
	const keys = Object.keys(def.shape);
	const ownSymbols = Object.getOwnPropertySymbols(def.shape);
	const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
	const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
	for (const k of allKeys) if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
	const okeys = optionalKeys(def.shape);
	return {
		...def,
		allKeys,
		symbolKeys,
		keySet: new Set(keys),
		numKeys: keys.length,
		optionalKeys: new Set(okeys)
	};
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
	const unrecognized = [];
	const keySet = def.keySet;
	const _catchall = def.catchall._zod;
	const t = _catchall.def.type;
	const optin = _catchall.optin;
	const optout = _catchall.optout;
	let seen = 0;
	for (const key in input) {
		if (abortEarly && payload.issues.length !== seen) {
			if (aborted(payload, seen)) break;
			seen = payload.issues.length;
		}
		if (keySet.has(key)) continue;
		if (key === "__proto__") {
			if (t === "never") unrecognized.push(key);
			continue;
		}
		if (t === "never") {
			unrecognized.push(key);
			continue;
		}
		const r = _catchall.run({
			value: input[key],
			issues: []
		}, ctx);
		if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
		else handlePropertyResult(r, payload, key, input, optin, optout);
	}
	if (unrecognized.length) payload.issues.push({
		code: "unrecognized_keys",
		keys: unrecognized,
		input,
		inst,
		continue: true
	});
	if (!proms.length) return payload;
	return Promise.all(proms).then(() => {
		return payload;
	});
}
var $ZodObject = /*@__PURE__*/ $constructor("$ZodObject", (inst, def) => {
	$ZodType.init(inst, def);
	const desc = Object.getOwnPropertyDescriptor(def, "shape");
	const sh = desc?.get ? desc.get.raw : def.shape ?? {};
	if (sh) {
		const get = () => {
			const newSh = { ...sh };
			Object.defineProperty(def, "shape", { value: newSh });
			get.raw = newSh;
			return newSh;
		};
		get.raw = sh;
		Object.defineProperty(def, "shape", { get });
	}
	const _normalized = cached(() => normalizeDef(def));
	defineLazyInternal(inst, "propValues", (zod) => {
		const shape = zod.def.shape;
		const propValues = {};
		for (const key in shape) {
			const field = shape[key]._zod;
			if (field.values) {
				if (!Object.prototype.hasOwnProperty.call(propValues, key)) assignProp(propValues, key, /* @__PURE__ */ new Set());
				for (const v of field.values) propValues[key].add(v);
				if (field.optin !== void 0) propValues[key].add(void 0);
			}
		}
		return propValues;
	});
	const isObject$2 = isObject;
	const catchall = def.catchall;
	let value;
	const memo = globalConfig.memoizer;
	memo?.attach(inst);
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$2(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
		const proms = [];
		const shape = value.shape;
		const abortEarly = ctx?.abortEarly;
		let seen = payload.issues.length;
		for (const key of value.allKeys) {
			if (abortEarly && payload.issues.length !== seen) {
				if (aborted(payload, seen)) break;
				seen = payload.issues.length;
			}
			if (key === "__proto__") continue;
			const el = shape[key];
			const optin = el._zod.optin;
			const optout = el._zod.optout;
			const r = el._zod.run({
				value: input[key],
				issues: []
			}, ctx);
			if (r instanceof Promise) proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
			else handlePropertyResult(r, payload, key, input, optin, optout);
		}
		if (!catchall) return proms.length ? Promise.all(proms).then(() => payload) : payload;
		return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
	};
});
var $ZodObjectJIT = /*@__PURE__*/ $constructor("$ZodObjectJIT", (inst, def) => {
	$ZodObject.init(inst, def);
	const superParse = inst._zod.parse;
	const _normalized = cached(() => normalizeDef(def));
	const memo = globalConfig.memoizer;
	const generateFastpass = (shape) => {
		const normalized = _normalized.value;
		const syms = normalized.symbolKeys;
		const doc = new Doc(["payload", "ctx"], {
			shape,
			inst,
			memo,
			syms
		});
		const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
		const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		doc.write(`const input = payload.value;`);
		const ids = Object.create(null);
		let counter = 0;
		for (const key of normalized.allKeys) ids[key] = `key_${counter++}`;
		doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
		for (const key of normalized.allKeys) {
			if (key === "__proto__") continue;
			const id = ids[key];
			const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
			const isPresent = `${k} in input`;
			const schema = shape[key];
			const optin = schema?._zod?.optin;
			const isOptionalIn = optin !== void 0;
			const isOptionalOut = schema?._zod?.optout === "optional";
			doc.write(`const ${id} = ${parseStr(k)};`);
			if (isOptionalIn && isOptionalOut) {
				const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
				doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
			} else if (!isOptionalIn) doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
			else {
				doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
				if (optin === "defaulted") doc.write(`newResult[${k}] = ${id}.value;`);
				else doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
			}
		}
		doc.write(`payload.value = newResult;`);
		doc.write(`return payload;`);
		return doc.compile();
	};
	let fastpass;
	const isObject$1 = isObject;
	const jit = !globalConfig.jitless;
	const fastEnabled = jit && allowsEval.value;
	const catchall = def.catchall;
	let value;
	inst._zod.parse = (payload, ctx) => {
		value ?? (value = _normalized.value);
		const input = payload.value;
		if (!isObject$1(input)) {
			payload.issues.push({
				expected: "object",
				code: "invalid_type",
				input,
				inst
			});
			return payload;
		}
		if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
			if (!fastpass) fastpass = generateFastpass(def.shape);
			payload = fastpass(payload, ctx);
			if (!catchall) return payload;
			return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
		}
		return superParse(payload, ctx);
	};
});
function handleUnionResults(results, final, inst, ctx) {
	for (const result of results) if (result.issues.length === 0) {
		final.value = result.value;
		return final;
	}
	const nonaborted = results.filter((r) => !aborted(r));
	if (nonaborted.length === 1) {
		final.value = nonaborted[0].value;
		return nonaborted[0];
	}
	final.issues.push({
		code: "invalid_union",
		input: final.value,
		inst,
		errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
	});
	return final;
}
var $ZodUnion = /*@__PURE__*/ $constructor("$ZodUnion", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== void 0) ? "optional" : void 0);
	defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : void 0);
	defineLazyInternal(inst, "values", (zod) => {
		if (zod.def.options.every((o) => o._zod.values)) return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		if (zod.def.options.every((o) => o._zod.pattern)) {
			const patterns = zod.def.options.map((o) => o._zod.pattern);
			return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
		}
	});
	const first = def.options.length === 1 ? def.options[0]._zod.run : null;
	inst._zod.parse = (payload, ctx) => {
		if (first) return first(payload, ctx);
		let async = false;
		const results = [];
		for (const option of def.options) {
			const result = option._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) {
				results.push(result);
				async = true;
			} else {
				if (result.issues.length === 0) return result;
				results.push(result);
			}
		}
		if (!async) return handleUnionResults(results, payload, inst, ctx);
		return Promise.all(results).then((results) => {
			return handleUnionResults(results, payload, inst, ctx);
		});
	};
});
var $ZodIntersection = /*@__PURE__*/ $constructor("$ZodIntersection", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, ctx) => {
		const input = payload.value;
		const left = def.left._zod.run({
			value: input,
			issues: []
		}, ctx);
		const right = def.right._zod.run({
			value: input,
			issues: []
		}, ctx);
		if (left instanceof Promise || right instanceof Promise) return Promise.all([left, right]).then(([left, right]) => {
			return handleIntersectionResults(payload, left, right);
		});
		return handleIntersectionResults(payload, left, right);
	};
});
function mergeValues$1(a, b) {
	if (a === b) return {
		valid: true,
		data: a
	};
	if (a instanceof Date && b instanceof Date && +a === +b) return {
		valid: true,
		data: a
	};
	if (isPlainObject(a) && isPlainObject(b)) {
		const bKeys = Object.keys(b);
		const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		if (Object.prototype.hasOwnProperty.call(newObj, "__proto__")) delete newObj.__proto__;
		for (const key of sharedKeys) {
			if (key === "__proto__") continue;
			const sharedValue = mergeValues$1(a[key], b[key]);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
			};
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	}
	if (Array.isArray(a) && Array.isArray(b)) {
		if (a.length !== b.length) return {
			valid: false,
			mergeErrorPath: []
		};
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const itemA = a[index];
			const itemB = b[index];
			const sharedValue = mergeValues$1(itemA, itemB);
			if (!sharedValue.valid) return {
				valid: false,
				mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
			};
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	}
	return {
		valid: false,
		mergeErrorPath: []
	};
}
function handleIntersectionResults(result, left, right) {
	const unrecKeys = /* @__PURE__ */ new Map();
	let unrecIssue;
	const keyIssues = /* @__PURE__ */ new Map();
	const collect = (iss, side) => {
		let keys;
		if (iss.code === "unrecognized_keys" && !iss.path?.length) {
			unrecIssue ?? (unrecIssue = iss);
			keys = iss.keys;
		} else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
			const k = String(iss.path[0]);
			if (!keyIssues.has(k)) keyIssues.set(k, iss);
			keys = [k];
		} else return false;
		for (const k of keys) {
			if (!unrecKeys.has(k)) unrecKeys.set(k, {});
			unrecKeys.get(k)[side] = true;
		}
		return true;
	};
	for (const iss of left.issues) if (!collect(iss, "l")) result.issues.push(iss);
	for (const iss of right.issues) if (!collect(iss, "r")) result.issues.push(iss);
	const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
	if (bothKeys.length) {
		const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
		if (aggregated.length) result.issues.push({
			...unrecIssue,
			keys: aggregated
		});
		for (const k of bothKeys) if (!aggregated.includes(k) && keyIssues.has(k)) result.issues.push(keyIssues.get(k));
	}
	const merged = mergeValues$1(left.value, right.value);
	if (!merged.valid) {
		if (aborted(result)) return result;
		throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(merged.mergeErrorPath)}`);
	}
	result.value = merged.data;
	return result;
}
var $ZodEnum = /*@__PURE__*/ $constructor("$ZodEnum", (inst, def) => {
	$ZodType.init(inst, def);
	const values = getEnumValues(def.entries);
	const valuesSet = new Set(values);
	inst._zod.values = valuesSet;
	defineLazyInternal(inst, "pattern", (zod) => {
		const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
		return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex$1(o.toString())).join("|")})$` : "^[^\\s\\S]$");
	});
	inst._zod.parse = (payload, _ctx) => {
		const input = payload.value;
		if (valuesSet.has(input)) return payload;
		payload.issues.push({
			code: "invalid_value",
			values,
			input,
			inst
		});
		return payload;
	};
});
var $ZodTransform = /*@__PURE__*/ $constructor("$ZodTransform", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "optional";
	globalConfig.memoizer?.guard(inst);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		const _out = def.transform(payload.value, payload);
		if (ctx.async) return (_out instanceof Promise ? _out : Promise.resolve(_out)).then((output) => {
			payload.value = output;
			return payload;
		});
		if (_out instanceof Promise) throw new $ZodAsyncError();
		payload.value = _out;
		return payload;
	};
});
function handleOptionalResult(payload, result) {
	payload.value = result.issues.length ? void 0 : result.value;
	return payload;
}
var $ZodOptional = /*@__PURE__*/ $constructor("$ZodOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	inst._zod.optout = "optional";
	defineLazyInternal(inst, "values", (zod) => {
		const values = zod.def.innerType._zod.values;
		return values ? /* @__PURE__ */ new Set([...values, void 0]) : void 0;
	});
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === void 0) {
			if (def.innerType._zod.optin !== "defaulted") return payload;
			const result = def.innerType._zod.run({
				value: payload.value,
				issues: []
			}, ctx);
			if (result instanceof Promise) return result.then((result) => handleOptionalResult(payload, result));
			return handleOptionalResult(payload, result);
		}
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodExactOptional = /*@__PURE__*/ $constructor("$ZodExactOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
	inst._zod.parse = (payload, ctx) => {
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodNullable = /*@__PURE__*/ $constructor("$ZodNullable", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "pattern", (zod) => {
		const pattern = zod.def.innerType._zod.pattern;
		return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : void 0;
	});
	defineLazyInternal(inst, "values", (zod) => {
		return zod.def.innerType._zod.values ? /* @__PURE__ */ new Set([...zod.def.innerType._zod.values, null]) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		if (payload.value === null) return payload;
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodDefault = /*@__PURE__*/ $constructor("$ZodDefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) {
			payload.value = def.defaultValue;
			/**
			* $ZodDefault returns the default value immediately in forward direction.
			* It doesn't pass the default value into the validator ("prefault"). There's no reason to pass the default value through validation. The validity of the default is enforced by TypeScript statically. Otherwise, it's the responsibility of the user to ensure the default is valid. In the case of pipes with divergent in/out types, you can specify the default on the `in` schema of your ZodPipe to set a "prefault" for the pipe.   */
			return payload;
		}
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleDefaultResult(result, def));
		return handleDefaultResult(result, def);
	};
});
function handleDefaultResult(payload, def) {
	if (payload.value === void 0) payload.value = def.defaultValue;
	return payload;
}
var $ZodPrefault = /*@__PURE__*/ $constructor("$ZodPrefault", (inst, def) => {
	$ZodType.init(inst, def);
	inst._zod.optin = "defaulted";
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		if (payload.value === void 0) payload.value = def.defaultValue;
		return def.innerType._zod.run(payload, ctx);
	};
});
var $ZodNonOptional = /*@__PURE__*/ $constructor("$ZodNonOptional", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => {
		const v = zod.def.innerType._zod.values;
		return v ? new Set([...v].filter((x) => x !== void 0)) : void 0;
	});
	inst._zod.parse = (payload, ctx) => {
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then((result) => handleNonOptionalResult(result, inst));
		return handleNonOptionalResult(result, inst);
	};
});
function handleNonOptionalResult(payload, inst) {
	if (!payload.issues.length && payload.value === void 0) payload.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: payload.value,
		inst
	});
	return payload;
}
function handleCatchResult(payload, result, def, ctx) {
	if (!result.issues.length) {
		payload.value = result.value;
		if (result.memo) payload.memo = true;
		return payload;
	}
	payload.value = def.catchValue({
		...result,
		value: payload.value,
		error: { issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config())) },
		input: payload.value
	});
	return payload;
}
var $ZodCatch = /*@__PURE__*/ $constructor("$ZodCatch", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run({
			value: payload.value,
			issues: []
		}, ctx);
		if (result instanceof Promise) return result.then((result) => handleCatchResult(payload, result, def, ctx));
		return handleCatchResult(payload, result, def, ctx);
	};
});
var $ZodPipe = /*@__PURE__*/ $constructor("$ZodPipe", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") {
			const right = def.out._zod.run(payload, ctx);
			if (right instanceof Promise) return right.then((right) => handlePipeResult(right, def.in, ctx));
			return handlePipeResult(right, def.in, ctx);
		}
		const left = def.in._zod.run(payload, ctx);
		if (left instanceof Promise) return left.then((left) => handlePipeResult(left, def.out, ctx));
		return handlePipeResult(left, def.out, ctx);
	};
});
function handlePipeResult(left, next, ctx) {
	if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
		left.aborted = true;
		return left;
	}
	return next._zod.run({
		value: left.value,
		issues: left.issues
	}, ctx);
}
var $ZodReadonly = /*@__PURE__*/ $constructor("$ZodReadonly", (inst, def) => {
	$ZodType.init(inst, def);
	defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
	defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
	defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
	defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
	inst._zod.parse = (payload, ctx) => {
		if (ctx.direction === "backward") return def.innerType._zod.run(payload, ctx);
		const result = def.innerType._zod.run(payload, ctx);
		if (result instanceof Promise) return result.then(handleReadonlyResult);
		return handleReadonlyResult(result);
	};
});
function handleReadonlyResult(payload) {
	if (!payload.memo) payload.value = Object.freeze(payload.value);
	return payload;
}
var $ZodCustom = /*@__PURE__*/ $constructor("$ZodCustom", (inst, def) => {
	$ZodCheck.init(inst, def);
	$ZodType.init(inst, def);
	inst._zod.parse = (payload, _) => {
		return payload;
	};
	inst._zod.check = (payload) => {
		const input = payload.value;
		const r = def.fn(input);
		if (r instanceof Promise) return r.then((r) => handleRefineResult(r, payload, input, inst));
		handleRefineResult(r, payload, input, inst);
	};
});
function handleRefineResult(result, payload, input, inst) {
	if (!result) {
		const _iss = {
			code: "custom",
			input,
			inst,
			path: [...inst._zod.def.path ?? []],
			continue: !inst._zod.def.abort
		};
		if (inst._zod.def.params) _iss.params = inst._zod.def.params;
		payload.issues.push(issue(_iss));
	}
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/memoizer.js
var $ZodCyclicError = class extends Error {
	constructor() {
		super(`Cannot parse a reference cycle that closes through a transform`);
		this.name = "ZodCyclicError";
	}
};
/** Keyed off the context object every schema in one parse call already shares. */
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
	return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
	return issues.map((iss) => iss.path ? {
		...iss,
		path: iss.path.slice()
	} : { ...iss });
}
var recursive = /*@__PURE__*/ new WeakMap();
/** What the walk established, in order of certainty: ordered so the strongest answer among children wins. */
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
/** Whether this schema's subtree contains a cycle, so one parse can re-enter it. */
function isRecursive(inst, stack, resolve) {
	const cached = recursive.get(inst);
	if (cached !== void 0) return cached ? PROVEN : NONE;
	if (stack.has(inst)) return PROVEN;
	stack.add(inst);
	let result = NONE;
	const check = (child) => {
		if (result !== PROVEN && child?._zod) {
			const answer = isRecursive(child, stack, resolve);
			if (answer > result) result = answer;
		}
	};
	const shape = (sh, spread) => {
		let answer = NONE;
		for (const key of Reflect.ownKeys(sh)) {
			const desc = Object.getOwnPropertyDescriptor(sh, key);
			if (spread && !desc.enumerable) continue;
			const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
			if (child > answer) answer = child;
		}
		return answer;
	};
	const merge = (answer) => {
		if (answer > result) result = answer;
	};
	const def = inst._zod.def;
	switch (def.type) {
		case "object": {
			const raw = rawShape(def);
			merge(raw ? shape(raw, true) : ASSUMED);
			check(def.catchall);
			break;
		}
		case "array":
			check(def.element);
			break;
		case "tuple":
			for (const el of def.items) check(el);
			check(def.rest);
			break;
		case "record":
		case "map":
			check(def.keyType);
			check(def.valueType);
			break;
		case "set":
			check(def.valueType);
			break;
		case "union":
			for (const el of def.options) check(el);
			break;
		case "intersection":
			check(def.left);
			check(def.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			check(def.innerType);
			break;
		case "pipe":
			check(def.in);
			check(def.out);
			break;
		case "function":
			check(def.input);
			check(def.output);
			break;
		case "lazy": {
			const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : void 0);
			merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (const key in def) {
			const desc = Object.getOwnPropertyDescriptor(def, key);
			if (!desc || desc.get) continue;
			const value = desc.value;
			if (!value || typeof value !== "object") continue;
			if (value._zod) check(value);
			else if (Array.isArray(value)) for (const el of value) check(el);
		}
	}
	stack.delete(inst);
	return settle(inst, result);
}
/** An assumed answer must not outlive the resolution that settles it, so only a certain one is cached. */
function settle(inst, answer) {
	if (answer !== ASSUMED) recursive.set(inst, answer === PROVEN);
	return answer;
}
function bucketFor(state, inst) {
	let bucket = state.buckets.get(inst);
	if (!bucket) {
		bucket = /* @__PURE__ */ new WeakMap();
		state.buckets.set(inst, bucket);
	}
	return bucket;
}
var handoff;
var open = [];
var memo = {
	alloc(_inst, payload, empty) {
		const bucket = handoff;
		if (!bucket) return empty;
		handoff = void 0;
		const entry = {
			value: empty,
			issues: null
		};
		bucket.set(payload.value, entry);
		open.push(entry);
		return empty;
	},
	guard(inst) {
		var _a;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value)) throw new $ZodCyclicError();
				return base(payload, ctx);
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	},
	attach(inst) {
		var _a;
		let isRecursiveInst;
		let rechecked = false;
		let lastCtx;
		let lastBucket;
		(_a = inst._zod).deferred ?? (_a.deferred = []);
		inst._zod.deferred.push(() => {
			const base = inst._zod.parse;
			const wrapped = (payload, ctx) => {
				if (isRecursiveInst === void 0) {
					const walked = isRecursive(inst, /* @__PURE__ */ new Set(), false);
					if (walked === NONE) {
						inst._zod.parse = base;
						if (inst._zod.run === wrapped) inst._zod.run = base;
						return base(payload, ctx);
					}
					if (walked === PROVEN || rechecked) isRecursiveInst = true;
					else rechecked = true;
				}
				const input = payload.value;
				if (!isRef(input)) return base(payload, ctx);
				let state = ctx[STATE];
				if (!state) {
					state = {
						buckets: /* @__PURE__ */ new WeakMap(),
						backEdges: void 0
					};
					ctx[STATE] = state;
				}
				let bucket;
				if (lastCtx === ctx) bucket = lastBucket;
				else {
					bucket = bucketFor(state, inst);
					lastCtx = ctx;
					lastBucket = bucket;
				}
				const hit = bucket.get(input);
				if (hit) {
					payload.value = hit.value;
					if (hit.issues) {
						if (hit.issues.length) payload.issues.push(...cloneIssues(hit.issues));
					} else {
						payload.memo = true;
						state.backEdges ?? (state.backEdges = /* @__PURE__ */ new WeakSet());
						state.backEdges.add(hit.value);
					}
					return payload;
				}
				handoff = bucket;
				const depth = open.length;
				const result = base(payload, ctx);
				handoff = void 0;
				const entry = open.length > depth ? open.pop() : void 0;
				if (result instanceof Promise) return result.then((r) => {
					if (entry) entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
					return r;
				});
				if (entry) entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
				return result;
			};
			inst._zod.parse = wrapped;
			if (inst._zod.run === base) inst._zod.run = wrapped;
		});
	}
};
/** The memoizer that gives containers cycle support. `zod` installs it by default; `zod/mini` opts in with `config({ memoizer: memoizer() })`. */
function memoizer() {
	return memo;
}
/** Whether this value is a node a back-edge resolved to before it finished. */
function isBackEdge(ctx, value) {
	const backEdges = ctx[STATE]?.backEdges;
	return backEdges !== void 0 && isRef(value) && backEdges.has(value);
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/locales/en.js
var error = () => {
	const Sizable = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function getSizing(origin) {
		return Sizable[origin] ?? null;
	}
	const FormatDictionary = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	};
	const TypeDictionary = { nan: "NaN" };
	function getTypeName(type, input) {
		if (type === "number" && typeof input === "number" && !Number.isFinite(input)) return String(input);
		return TypeDictionary[type] ?? type;
	}
	return (issue) => {
		switch (issue.code) {
			case "invalid_type": return `Invalid input: expected ${getTypeName(issue.expected)}, received ${getTypeName(parsedType(issue.input), issue.input)}`;
			case "invalid_value":
				if (issue.values.length === 1) return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
				return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
			case "too_big": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
				return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
			}
			case "too_small": {
				const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
				const sizing = getSizing(issue.origin);
				if (sizing) return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
				return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
			}
			case "invalid_format": {
				const _issue = issue;
				if (_issue.format === "starts_with") return `Invalid string: must start with "${_issue.prefix}"`;
				if (_issue.format === "ends_with") return `Invalid string: must end with "${_issue.suffix}"`;
				if (_issue.format === "includes") return `Invalid string: must include "${_issue.includes}"`;
				if (_issue.format === "regex") return `Invalid string: must match pattern ${_issue.pattern}`;
				return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${issue.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${issue.origin}`;
			case "invalid_union":
				if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) return `Invalid discriminator value. Expected ${issue.options.map((o) => `'${o}'`).join(" | ")}`;
				if (issue.inclusive === false) return "Invalid input: more than one option matched";
				return "Invalid input";
			case "invalid_element": return `Invalid value in ${issue.origin}`;
			default: return `Invalid input`;
		}
	};
};
function en_default() {
	return { localeError: error() };
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/registries.js
var _a;
var $ZodRegistry = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
	}
	add(schema, ..._meta) {
		const meta = _meta[0];
		this._map.set(schema, meta);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.set(meta.id, schema);
		return this;
	}
	clear() {
		this._map = /* @__PURE__ */ new WeakMap();
		this._idmap = /* @__PURE__ */ new Map();
		return this;
	}
	remove(schema) {
		const meta = this._map.get(schema);
		if (meta && typeof meta === "object" && "id" in meta) this._idmap.delete(meta.id);
		this._map.delete(schema);
		return this;
	}
	get(schema) {
		const p = schema._zod.parent;
		if (p) {
			const pm = { ...this.get(p) ?? {} };
			delete pm.id;
			const f = {
				...pm,
				...this._map.get(schema)
			};
			return Object.keys(f).length ? f : void 0;
		}
		return this._map.get(schema);
	}
	has(schema) {
		return this._map.has(schema);
	}
};
function registry() {
	return new $ZodRegistry();
}
(_a = globalThis).__zod_globalRegistry ?? (_a.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
	if (def.checks) def.checks = [...def.checks];
	return def;
}
// @__NO_SIDE_EFFECTS__
function _string(Class, params) {
	return new Class(snapshotChecks({
		type: "string",
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _email(Class, params) {
	return new Class({
		type: "string",
		format: "email",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _guid(Class, params) {
	return new Class({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuid(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv4(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v4",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv6(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v6",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uuidv7(Class, params) {
	return new Class({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: false,
		version: "v7",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _url(Class, params) {
	return new Class({
		type: "string",
		format: "url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _emoji(Class, params) {
	return new Class({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _nanoid(Class, params) {
	return new Class({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link _cuid2} instead.
* See https://github.com/paralleldrive/cuid.
*/
// @__NO_SIDE_EFFECTS__
function _cuid(Class, params) {
	return new Class({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cuid2(Class, params) {
	return new Class({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ulid(Class, params) {
	return new Class({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _xid(Class, params) {
	return new Class({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ksuid(Class, params) {
	return new Class({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv4(Class, params) {
	return new Class({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _ipv6(Class, params) {
	return new Class({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv4(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _cidrv6(Class, params) {
	return new Class({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64(Class, params) {
	return new Class({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _base64url(Class, params) {
	return new Class({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _e164(Class, params) {
	return new Class({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _jwt(Class, params) {
	return new Class({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: false,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDateTime(Class, params) {
	return new Class({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: false,
		local: false,
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDate(Class, params) {
	return new Class({
		type: "string",
		format: "date",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoTime(Class, params) {
	return new Class({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _isoDuration(Class, params) {
	return new Class({
		type: "string",
		format: "duration",
		check: "string_format",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _number(Class, params) {
	return new Class(snapshotChecks({
		type: "number",
		checks: [],
		...normalizeParams(params)
	}));
}
// @__NO_SIDE_EFFECTS__
function _int(Class, params) {
	return new Class({
		type: "number",
		check: "number_format",
		abort: false,
		format: "safeint",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _unknown(Class) {
	return new Class({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function _never(Class, params) {
	return new Class({
		type: "never",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _lt(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _lte(value, params) {
	return new $ZodCheckLessThan({
		check: "less_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _gt(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: false
	});
}
// @__NO_SIDE_EFFECTS__
function _gte(value, params) {
	return new $ZodCheckGreaterThan({
		check: "greater_than",
		...normalizeParams(params),
		value,
		inclusive: true
	});
}
// @__NO_SIDE_EFFECTS__
function _multipleOf(value, params) {
	return new $ZodCheckMultipleOf({
		check: "multiple_of",
		...normalizeParams(params),
		value
	});
}
// @__NO_SIDE_EFFECTS__
function _maxLength(maximum, params) {
	return new $ZodCheckMaxLength({
		check: "max_length",
		...normalizeParams(params),
		maximum
	});
}
// @__NO_SIDE_EFFECTS__
function _minLength(minimum, params) {
	return new $ZodCheckMinLength({
		check: "min_length",
		...normalizeParams(params),
		minimum
	});
}
// @__NO_SIDE_EFFECTS__
function _length(length, params) {
	return new $ZodCheckLengthEquals({
		check: "length_equals",
		...normalizeParams(params),
		length
	});
}
// @__NO_SIDE_EFFECTS__
function _regex(pattern, params) {
	return new $ZodCheckRegex({
		check: "string_format",
		format: "regex",
		...normalizeParams(params),
		pattern
	});
}
// @__NO_SIDE_EFFECTS__
function _lowercase(params) {
	return new $ZodCheckLowerCase({
		check: "string_format",
		format: "lowercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _uppercase(params) {
	return new $ZodCheckUpperCase({
		check: "string_format",
		format: "uppercase",
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _includes(includes, params) {
	return new $ZodCheckIncludes({
		check: "string_format",
		format: "includes",
		...normalizeParams(params),
		includes
	});
}
// @__NO_SIDE_EFFECTS__
function _startsWith(prefix, params) {
	return new $ZodCheckStartsWith({
		check: "string_format",
		format: "starts_with",
		...normalizeParams(params),
		prefix
	});
}
// @__NO_SIDE_EFFECTS__
function _endsWith(suffix, params) {
	return new $ZodCheckEndsWith({
		check: "string_format",
		format: "ends_with",
		...normalizeParams(params),
		suffix
	});
}
// @__NO_SIDE_EFFECTS__
function _overwrite(tx) {
	return new $ZodCheckOverwrite({
		check: "overwrite",
		tx
	});
}
// @__NO_SIDE_EFFECTS__
function _normalize(form) {
	return /* @__PURE__ */ _overwrite((input) => input.normalize(form));
}
// @__NO_SIDE_EFFECTS__
function _trim() {
	return /* @__PURE__ */ _overwrite((input) => input.trim());
}
// @__NO_SIDE_EFFECTS__
function _toLowerCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function _toUpperCase() {
	return /* @__PURE__ */ _overwrite((input) => input.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function _slugify() {
	return /* @__PURE__ */ _overwrite((input) => slugify(input));
}
// @__NO_SIDE_EFFECTS__
function _array(Class, element, params) {
	return new Class({
		type: "array",
		element,
		...normalizeParams(params)
	});
}
// @__NO_SIDE_EFFECTS__
function _refine(Class, fn, _params) {
	return new Class({
		type: "custom",
		check: "custom",
		fn,
		...normalizeParams(_params)
	});
}
// @__NO_SIDE_EFFECTS__
function _superRefine(fn, params) {
	const ch = /* @__PURE__ */ _check((payload) => {
		payload.addIssue = (issue$2) => {
			if (typeof issue$2 === "string") payload.issues.push(issue(issue$2, payload.value, ch._zod.def));
			else {
				const _issue = issue$2;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = ch);
				_issue.continue ?? (_issue.continue = !ch._zod.def.abort);
				payload.issues.push(issue(_issue));
			}
		};
		return fn(payload.value, payload);
	}, params);
	return ch;
}
// @__NO_SIDE_EFFECTS__
function _check(fn, params) {
	const ch = new $ZodCheck({
		check: "custom",
		...normalizeParams(params)
	});
	ch._zod.check = fn;
	return ch;
}
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
	for (const source of sources) for (const key of Reflect.ownKeys(source)) if (Object.prototype.propertyIsEnumerable.call(source, key)) assignProp(target, key, source[key]);
	return target;
}
function initializeContext(params) {
	let target = params?.target ?? "draft-2020-12";
	if (target === "draft-4") target = "draft-04";
	if (target === "draft-7") target = "draft-07";
	return {
		processors: params.processors ?? {},
		metadataRegistry: params?.metadata ?? globalRegistry,
		target,
		unrepresentable: params?.unrepresentable ?? "throw",
		override: params?.override ?? (() => {}),
		io: params?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: params?.cycles ?? "ref",
		reused: params?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: params?.external ?? void 0
	};
}
/**
* Applies the `unrepresentable` setting at a site that has no JSON Schema equivalent. Throws
* `message` unless the setting (or the handler's return value) says otherwise. Returns `true` if a
* custom JSON Schema was written into `json`, in which case the caller must not write its own.
*/
function handleUnrepresentable(schema, ctx, json, params, message) {
	const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({
		zodSchema: schema,
		path: params.path,
		message
	}) : ctx.unrepresentable;
	if (result === "any") return false;
	if (result === void 0 || result === "throw") throw new Error(message);
	Object.assign(json, result);
	return true;
}
function processSchema(schema, ctx, _params = {
	path: [],
	schemaPath: []
}) {
	var _a;
	const def = schema._zod.def;
	const seen = ctx.seen.get(schema);
	if (seen) {
		seen.count++;
		if (_params.schemaPath.includes(schema)) seen.cycle = _params.path;
		return seen.schema;
	}
	const result = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: _params.path
	};
	ctx.seen.set(schema, result);
	ctx.sharedDefsExtractedFor = void 0;
	ctx.sharedEmitDoneFor = void 0;
	const overrideSchema = schema._zod.toJSONSchema?.();
	if (overrideSchema) result.schema = overrideSchema;
	else {
		const params = {
			..._params,
			schemaPath: [..._params.schemaPath, schema],
			path: _params.path
		};
		if (schema._zod.processJSONSchema) schema._zod.processJSONSchema(ctx, result.schema, params);
		else {
			const _json = result.schema;
			const processor = ctx.processors[def.type];
			if (!processor) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
			processor(schema, ctx, _json, params);
		}
		const parent = schema._zod.parent;
		if (parent) {
			if (!result.ref) result.ref = parent;
			processSchema(parent, ctx, params);
			ctx.seen.get(parent).isParent = true;
		}
	}
	const meta = ctx.metadataRegistry.get(schema);
	if (meta) assignProps(result.schema, meta);
	if (ctx.io === "input" && isTransforming(schema)) {
		delete result.schema.examples;
		delete result.schema.default;
	}
	if (ctx.io === "input" && "_prefault" in result.schema) (_a = result.schema).default ?? (_a.default = result.schema._prefault);
	delete result.schema._prefault;
	return ctx.seen.get(schema).schema;
}
function encodeJSONPointerSegment(segment) {
	return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external) return;
	const idToSchema = /* @__PURE__ */ new Map();
	for (const entry of ctx.seen.entries()) {
		const id = ctx.metadataRegistry.get(entry[0])?.id;
		if (id) {
			const existing = idToSchema.get(id);
			if (existing && existing !== entry[0]) throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			idToSchema.set(id, entry[0]);
		}
	}
	const makeURI = (entry) => {
		const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
		if (ctx.external) {
			const externalId = ctx.external.registry.get(entry[0])?.id;
			const uriGenerator = ctx.external.uri ?? ((id) => id);
			if (externalId) return { ref: uriGenerator(externalId) };
			const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
			entry[1].defId = id;
			return {
				defId: id,
				ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}`
			};
		}
		const uriPrefix = `#`;
		const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
		if (entry[1] === root && !entry[1].schema.id) return { ref: uriPrefix };
		const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
		return {
			defId,
			ref: defUriPrefix + encodeJSONPointerSegment(defId)
		};
	};
	const extractToDef = (entry) => {
		if (entry[1].schema.$ref) return;
		const seen = entry[1];
		const { ref, defId } = makeURI(entry);
		seen.def = { ...seen.schema };
		if (defId) seen.defId = defId;
		const schema = seen.schema;
		for (const key in schema) delete schema[key];
		schema.$ref = ref;
	};
	if (ctx.cycles === "throw") for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.cycle) throw new Error(`Cycle detected: #/${seen.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (schema === entry[0]) {
			extractToDef(entry);
			continue;
		}
		if (ctx.external) {
			const ext = ctx.external.registry.get(entry[0])?.id;
			if (schema !== entry[0] && ext) {
				extractToDef(entry);
				continue;
			}
		}
		if (ctx.metadataRegistry.get(entry[0])?.id) {
			extractToDef(entry);
			continue;
		}
		if (seen.cycle) {
			extractToDef(entry);
			continue;
		}
		if (seen.count > 1) {
			if (ctx.reused === "ref") extractToDef(entry);
		}
	}
	if (ctx.external) ctx.sharedDefsExtractedFor = ctx.external;
}
/** Rewrites `anyOf: [{type: "a"}, {type: "b"}]` to `type: ["a", "b"]`, which every JSON Schema draft treats as equivalent and most consumers render far better for the nullable case. Only branches that are a bare type assertion qualify — anything carrying a constraint, `$ref`, `const` or metadata is left alone. Runs after `flattenRef`, so a branch an override decorated or `$defs` extraction turned into a `$ref` is no longer bare and correctly stays in `anyOf`. `oneOf` is excluded: `integer` and `number` overlap, so "exactly one" and "at least one" are not the same there. OpenAPI 3.0 is excluded: its `type` must be a single string. */
function compactTypeUnion(schema) {
	const options = schema.anyOf;
	if (!Array.isArray(options) || options.length === 0 || schema.type !== void 0) return;
	const types = [];
	for (const option of options) {
		if (!option || typeof option !== "object") return;
		compactTypeUnion(option);
		const keys = Object.keys(option);
		if (keys.length !== 1 || keys[0] !== "type") return;
		const type = option.type;
		for (const member of Array.isArray(type) ? type : [type]) {
			if (typeof member !== "string") return;
			if (!types.includes(member)) types.push(member);
		}
	}
	delete schema.anyOf;
	schema.type = types.length === 1 ? types[0] : types;
}
/** Keywords `foldIntersection` knows how to combine. Anything else — `$ref`, `patternProperties`,
* an annotation like `description` — makes a member unfoldable, so a constraint this does not
* understand leaves the `allOf` alone instead of being silently dropped or misattributed. */
var FOLDABLE_KEYS = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]);
var UNION_KEYS = ["oneOf", "anyOf"];
/** A member's constraint on a key it does not declare itself. A `catchall` states one; `false`, an absent `additionalProperties`, and the empty schema a loose object emits state nothing. */
function undeclaredConstraint(member) {
	const extra = member.additionalProperties;
	if (extra === void 0 || extra === false || typeof extra !== "object" || extra === null) return null;
	return Object.keys(extra).length ? extra : null;
}
/** Combines object members into the single object they describe together, or returns `null` if any of them carries a keyword outside {@link FOLDABLE_KEYS}. */
function foldObjects(members) {
	const objects = [];
	for (const member of members) {
		if (typeof member !== "object" || member.type !== "object") return null;
		for (const key in member) if (!FOLDABLE_KEYS.has(key)) return null;
		objects.push(member);
	}
	const properties = {};
	const required = /* @__PURE__ */ new Set();
	for (const object of objects) {
		for (const key in object.properties) {
			if (Object.prototype.hasOwnProperty.call(properties, key)) continue;
			const parts = [];
			for (const other of objects) {
				const part = other.properties?.[key] ?? undeclaredConstraint(other);
				if (part === null || part === void 0) continue;
				if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part))) parts.push(part);
			}
			assignProp(properties, key, parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts });
		}
		for (const key of object.required ?? []) required.add(key);
	}
	const folded = {
		type: "object",
		properties
	};
	if (required.size) folded.required = [...required];
	if (objects.every((object) => object.additionalProperties === false)) folded.additionalProperties = false;
	else {
		const constraints = [];
		for (const object of objects) {
			const constraint = undeclaredConstraint(object);
			if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint))) constraints.push(constraint);
		}
		if (constraints.length === 1) folded.additionalProperties = constraints[0];
		else if (constraints.length > 1) folded.additionalProperties = { allOf: constraints };
	}
	return folded;
}
/** `additionalProperties` in an `allOf` member sees only that member's own `properties`, so two
* closed object members reject each other's keys and the schema validates nothing. Zod's parser
* pools the key sets instead — `handleIntersectionResults` reports a key as unrecognized only when
* *every* side rejects it — so the emitted schema has to pool them too, and folding the members
* into one object is the encoding that says so on every target.
*
* This runs from `finalize`, after `extractDefs`, which is what keeps it clear of the `$ref`
* machinery: a member extracted into `$defs` is already a `$ref` by now and declines to fold, so it
* keeps its reference and its own closedness rather than being inlined as a stale copy. */
function foldIntersection(json) {
	const allOf = json.allOf;
	if (!Array.isArray(allOf) || allOf.length < 2) return;
	for (const key of FOLDABLE_KEYS) if (key in json) return;
	const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
	let folded = null;
	if (!unions.length) folded = foldObjects(allOf);
	else {
		const union = unions[0];
		const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
		if (Object.keys(union).length !== 1) return;
		const rest = allOf.filter((m) => m !== union);
		const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
		if (branches.some((b) => !b)) return;
		folded = { [keyword]: branches };
	}
	if (!folded) return;
	delete json.allOf;
	assignProps(json, folded);
}
function finalize(ctx, schema) {
	const root = ctx.seen.get(schema);
	if (!root) throw new Error("Unprocessed schema. This is a bug in Zod.");
	const flattenRef = (zodSchema) => {
		const seen = ctx.seen.get(zodSchema);
		if (seen.ref === null) return;
		const schema = seen.def ?? seen.schema;
		const _cached = { ...schema };
		const ref = seen.ref;
		seen.ref = null;
		if (ref) {
			flattenRef(ref);
			const refSeen = ctx.seen.get(ref);
			const refSchema = refSeen.schema;
			if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
				schema.allOf = schema.allOf ?? [];
				schema.allOf.push(refSchema);
			} else assignProps(schema, refSchema);
			assignProps(schema, _cached);
			if (zodSchema._zod.parent === ref) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (!(key in _cached)) delete schema[key];
			}
			if (refSchema.$ref && refSeen.def) for (const key in schema) {
				if (key === "$ref" || key === "allOf") continue;
				if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) delete schema[key];
			}
		}
		const parent = zodSchema._zod.parent;
		if (parent && parent !== ref) {
			flattenRef(parent);
			const parentSeen = ctx.seen.get(parent);
			if (parentSeen?.schema.$ref) {
				schema.$ref = parentSeen.schema.$ref;
				if (parentSeen.def) for (const key in schema) {
					if (key === "$ref" || key === "allOf") continue;
					if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) delete schema[key];
				}
			}
		}
		ctx.override({
			zodSchema,
			jsonSchema: schema,
			path: seen.path ?? []
		});
	};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
		for (const entry of [...ctx.seen.entries()].reverse()) flattenRef(entry[0]);
		if (ctx.target !== "openapi-3.0") for (const entry of ctx.seen.entries()) compactTypeUnion(entry[1].def ?? entry[1].schema);
		for (const rewrite of ctx.deferred) rewrite();
		if (ctx.intersections.length) {
			const carriers = /* @__PURE__ */ new Map();
			for (const seen of ctx.seen.values()) for (const json of [seen.schema, seen.def]) {
				const allOf = json?.allOf;
				if (!Array.isArray(allOf)) continue;
				const existing = carriers.get(allOf);
				if (existing) existing.push(json);
				else carriers.set(allOf, [json]);
			}
			for (const allOf of ctx.intersections) for (const json of carriers.get(allOf) ?? []) foldIntersection(json);
		}
	}
	const result = {};
	if (ctx.target === "draft-2020-12") result.$schema = "https://json-schema.org/draft/2020-12/schema";
	else if (ctx.target === "draft-07") result.$schema = "http://json-schema.org/draft-07/schema#";
	else if (ctx.target === "draft-04") result.$schema = "http://json-schema.org/draft-04/schema#";
	else if (ctx.target === "openapi-3.0") {}
	if (ctx.external?.uri) {
		const id = ctx.external.registry.get(schema)?.id;
		if (!id) throw new Error("Schema is missing an `id` property");
		result.$id = ctx.external.uri(id);
	}
	assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
	const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
	if (rootMetaId !== void 0 && result.id === rootMetaId) delete result.id;
	const defs = ctx.external?.defs ?? {};
	if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) for (const entry of ctx.seen.entries()) {
		const seen = entry[1];
		if (seen.def && seen.defId) {
			if (seen.def.id === seen.defId) delete seen.def.id;
			assignProp(defs, seen.defId, seen.def);
		}
	}
	if (ctx.external) ctx.sharedEmitDoneFor = ctx.external;
	if (ctx.external) {} else if (Object.keys(defs).length > 0) {
		if (ctx.target === "draft-2020-12") result.$defs = defs;
		else result.definitions = defs;
	}
	try {
		const finalized = JSON.parse(JSON.stringify(result));
		Object.defineProperty(finalized, "~standard", {
			value: {
				...schema["~standard"],
				jsonSchema: {
					input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
					output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
				}
			},
			enumerable: false,
			writable: false
		});
		return finalized;
	} catch (_err) {
		throw new Error("Error converting schema to JSON.");
	}
}
function isTransforming(_schema, _ctx) {
	const ctx = _ctx ?? { seen: /* @__PURE__ */ new Set() };
	if (ctx.seen.has(_schema)) return false;
	ctx.seen.add(_schema);
	const def = _schema._zod.def;
	if (def.type === "transform") return true;
	if (def.type === "array") return isTransforming(def.element, ctx);
	if (def.type === "set") return isTransforming(def.valueType, ctx);
	if (def.type === "lazy") return isTransforming(def.getter(), ctx);
	if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") return isTransforming(def.innerType, ctx);
	if (def.type === "intersection") return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
	if (def.type === "record" || def.type === "map") return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
	if (def.type === "pipe") {
		if (_schema._zod.traits.has("$ZodCodec")) return true;
		return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
	}
	if (def.type === "object") {
		for (const key in def.shape) if (isTransforming(def.shape[key], ctx)) return true;
		return false;
	}
	if (def.type === "union") {
		for (const option of def.options) if (isTransforming(option, ctx)) return true;
		return false;
	}
	if (def.type === "tuple") {
		for (const item of def.items) if (isTransforming(item, ctx)) return true;
		if (def.rest && isTransforming(def.rest, ctx)) return true;
		return false;
	}
	return false;
}
/**
* Creates a toJSONSchema method for a schema instance.
* This encapsulates the logic of initializing context, processing, extracting defs, and finalizing.
*/
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
	const ctx = initializeContext({
		...params,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
	const { libraryOptions, target } = params ?? {};
	const ctx = initializeContext({
		...libraryOptions ?? {},
		target,
		io,
		processors
	});
	processSchema(schema, ctx);
	extractDefs(ctx, schema);
	return finalize(ctx, schema);
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
	if (agg[key] === void 0 || value > agg[key]) agg[key] = value;
};
var narrowMax = (agg, key, value) => {
	if (agg[key] === void 0 || value < agg[key]) agg[key] = value;
};
var narrowBoth = (agg, value) => {
	narrowMin(agg, "minimum", value);
	narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
	agg.multipleOf ?? (agg.multipleOf = []);
	if (!agg.multipleOf.includes(value)) agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
	agg.patterns ?? (agg.patterns = /* @__PURE__ */ new Set());
	agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
	agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
	agg.format = format;
	if (format.includes("int")) agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
	setFormat(agg, def.format);
	const [minimum, maximum] = ranges[def.format];
	narrowMin(agg, "minimum", minimum);
	narrowMax(agg, "maximum", maximum);
};
var contributors = {
	greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
	less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
	multiple_of: (agg, def) => addDivisor(agg, def.value),
	number_format: formatContributor(NUMBER_FORMAT_RANGES),
	bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
	min_length: minContributor,
	max_length: maxContributor,
	length_equals: (agg, def) => narrowBoth(agg, def.length),
	min_size: minContributor,
	max_size: maxContributor,
	size_equals: (agg, def) => narrowBoth(agg, def.size),
	string_format: (agg, def) => {
		setFormat(agg, def.format);
		if (def.pattern) addPattern(agg, def.pattern);
		if (def.format === "base64" || def.format === "base64url") agg.contentEncoding = def.format;
		if (def.local || def.precision === -1) agg.laxFormat = true;
	},
	mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
	const agg = {};
	const def = schema._zod.def;
	const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
	for (const ch of list) contributors[ch._zod.def.check]?.(agg, ch._zod.def);
	const bag = schema._zod.bag;
	if (bag.minimum !== void 0) narrowMin(agg, "minimum", bag.minimum);
	if (bag.exclusiveMinimum !== void 0) narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
	if (bag.maximum !== void 0) narrowMax(agg, "maximum", bag.maximum);
	if (bag.exclusiveMaximum !== void 0) narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
	if (bag.multipleOf !== void 0) addDivisor(agg, bag.multipleOf);
	if (bag.format !== void 0) {
		agg.format ?? (agg.format = bag.format);
		if (bag.format.includes("int")) agg.isInt = true;
	}
	if (bag.mime) intersectMime(agg, bag.mime);
	for (const pattern of bag.patterns ?? []) addPattern(agg, pattern);
	return agg;
}
var formatMap = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
};
var exactPatterns = /* @__PURE__ */ new Map([[base64Charset, base64], [base64urlCharset, base64url]]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
	const json = _json;
	json.type = "string";
	const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minLength = minimum;
	if (typeof maximum === "number") json.maxLength = maximum;
	if (format) {
		json.format = formatMap[format] ?? format;
		if (json.format === "") delete json.format;
		if (format === "time" || laxFormat) delete json.format;
	}
	if (contentEncoding) json.contentEncoding = contentEncoding;
	if (patterns && patterns.size > 0) {
		const patternList = [...patterns].map(exactPattern);
		if (patternList.length === 1) json.pattern = patternList[0].source;
		else if (patternList.length > 1) json.allOf = [...patternList.map((regex) => ({
			...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: regex.source
		}))];
	}
};
var numberProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
	json.type = isInt ? "integer" : "number";
	const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
	const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
	const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
	if (exMin) {
		if (legacy) {
			json.minimum = exclusiveMinimum;
			json.exclusiveMinimum = true;
		} else json.exclusiveMinimum = exclusiveMinimum;
	} else if (typeof minimum === "number") json.minimum = minimum;
	if (exMax) {
		if (legacy) {
			json.maximum = exclusiveMaximum;
			json.exclusiveMaximum = true;
		} else json.exclusiveMaximum = exclusiveMaximum;
	} else if (typeof maximum === "number") json.maximum = maximum;
	if (multipleOf) {
		const divisors = /* @__PURE__ */ new Set();
		for (const divisor of multipleOf) if (Number.isFinite(divisor) && divisor !== 0) divisors.add(Math.abs(divisor));
		else handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
		const [first, ...rest] = divisors;
		if (first !== void 0) json.multipleOf = first;
		if (rest.length) json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
	}
};
var neverProcessor = (_schema, _ctx, json, _params) => {
	json.not = {};
};
var enumProcessor = (schema, _ctx, json, _params) => {
	const def = schema._zod.def;
	const values = getEnumValues(def.entries);
	if (values.length === 0) {
		json.not = {};
		return;
	}
	if (values.every((v) => typeof v === "number")) json.type = "number";
	if (values.every((v) => typeof v === "string")) json.type = "string";
	json.enum = values;
};
var customProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
	handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const { minimum, maximum } = aggregateChecks(schema);
	if (typeof minimum === "number") json.minItems = minimum;
	if (typeof maximum === "number") json.maxItems = maximum;
	json.type = "array";
	json.items = processSchema(def.element, ctx, {
		...params,
		path: [...params.path, "items"]
	});
};
function inputOptin(schema) {
	const def = schema._zod.def;
	if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) return inputOptin(def.out);
	if (def.type === "catch") return inputOptin(def.innerType);
	return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
	const json = _json;
	const def = schema._zod.def;
	const shape = def.shape;
	if (Object.getOwnPropertySymbols(shape).length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) return;
	json.type = "object";
	json.properties = {};
	for (const key in shape) assignProp(json.properties, key, processSchema(shape[key], ctx, {
		...params,
		path: [
			...params.path,
			"properties",
			key
		]
	}));
	const requiredKeys = [];
	for (const key of Object.keys(shape)) {
		const field = def.shape[key];
		if (ctx.io === "input" ? inputOptin(field) === void 0 : field._zod.optout === void 0) requiredKeys.push(key);
	}
	if (requiredKeys.length > 0) json.required = requiredKeys;
	if (def.catchall?._zod.def.type === "never") json.additionalProperties = false;
	else if (!def.catchall) {
		if (ctx.io === "output") json.additionalProperties = false;
	} else if (def.catchall) json.additionalProperties = processSchema(def.catchall, ctx, {
		...params,
		path: [...params.path, "additionalProperties"]
	});
};
var unionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const isExclusive = def.inclusive === false;
	const options = def.options.map((x, i) => processSchema(x, ctx, {
		...params,
		path: [
			...params.path,
			isExclusive ? "oneOf" : "anyOf",
			i
		]
	}));
	if (isExclusive) json.oneOf = options;
	else json.anyOf = options;
};
var intersectionProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const a = processSchema(def.left, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			0
		]
	});
	const b = processSchema(def.right, ctx, {
		...params,
		path: [
			...params.path,
			"allOf",
			1
		]
	});
	const isSimpleIntersection = (val) => "allOf" in val && Object.keys(val).length === 1;
	const allOf = [...isSimpleIntersection(a) ? a.allOf : [a], ...isSimpleIntersection(b) ? b.allOf : [b]];
	json.allOf = allOf;
	ctx.intersections.push(allOf);
};
var nullableProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	const inner = processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	if (ctx.target === "openapi-3.0") {
		seen.ref = def.innerType;
		json.nullable = true;
	} else json.anyOf = [inner, { type: "null" }];
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
/** Round-trips a default value through JSON so the emitted schema is guaranteed to be valid JSON.
* A BigInt has no reliable encoding, so it goes through `unrepresentable` like any other
* unrepresentable value. Returns a sentinel when the caller must not write a default of its own. */
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
	let unrepresentable = false;
	const serialized = JSON.stringify(value, (_, val) => {
		if (typeof val !== "bigint") return val;
		unrepresentable = true;
		return null;
	});
	if (!unrepresentable) return JSON.parse(serialized);
	handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
	return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	if (ctx.io !== "input") return;
	const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
	if (value !== UNREPRESENTABLE_DEFAULT) json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	let catchValue;
	try {
		catchValue = def.catchValue(void 0);
	} catch {
		handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	const inIsTransform = def.in._zod.traits.has("$ZodTransform");
	const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
	processSchema(innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
	json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
	const def = schema._zod.def;
	processSchema(def.innerType, ctx, params);
	const seen = ctx.seen.get(schema);
	seen.ref = def.innerType;
};
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
	Object.defineProperty(proto, key, {
		configurable: true,
		enumerable: false,
		get() {
			const value = make(this);
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
			return value;
		},
		set(value) {
			Object.defineProperty(this, key, {
				value,
				configurable: true,
				writable: true
			});
		}
	});
}
var initializer = (inst, issues) => {
	$ZodError.init(inst, issues);
	inst.name = "ZodError";
	const proto = Object.getPrototypeOf(inst);
	if (_installedErrorProtos.has(proto)) return;
	_installedErrorProtos.add(proto);
	_lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
	_lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
	_lazyMethod(proto, "addIssue", (self) => (issue) => {
		self.issues.push(issue);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	_lazyMethod(proto, "addIssues", (self) => (issues) => {
		self.issues.push(...issues);
		self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
	});
	Object.defineProperty(proto, "isEmpty", {
		configurable: true,
		enumerable: false,
		get() {
			return this.issues.length === 0;
		}
	});
};
var ZodRealError = /*@__PURE__*/ $constructor("ZodError", initializer, void 0, { Parent: Error });
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/classic/parse.js
var parse = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);
//#endregion
//#region ../node_modules/.pnpm/zod@4.6.5/node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
	if (!globalConfig.localeError) config(en_default());
}
function _ensureDefaultMemoizer() {
	if (!globalConfig.memoizer) config({ memoizer: memoizer() });
}
var ZodType$1 = /*@__PURE__*/ $constructor("ZodType", (inst, def) => {
	_ensureDefaultLocale();
	$ZodType.init(inst, def);
	inst.def = def;
	inst.type = def.type;
	return inst;
}, {
	check(...chks) {
		const def = this.def;
		return this.clone(mergeDefs(def, { checks: [...def.checks ?? [], ...chks.map((ch) => typeof ch === "function" ? { _zod: {
			check: ch,
			def: { check: "custom" },
			onattach: []
		} } : ch)] }), { parent: true });
	},
	with(...chks) {
		return this.check(...chks);
	},
	clone(def, params) {
		return clone(this, def, params);
	},
	brand() {
		return this;
	},
	register(reg, meta) {
		reg.add(this, meta);
		return this;
	},
	refine(check, params) {
		return this.check(refine(check, params));
	},
	superRefine(refinement, params) {
		return this.check(superRefine(refinement, params));
	},
	overwrite(fn) {
		return this.check(/* @__PURE__ */ _overwrite(fn));
	},
	optional() {
		return optional(this);
	},
	exactOptional() {
		return exactOptional(this);
	},
	nullable() {
		return nullable(this);
	},
	nullish() {
		return optional(nullable(this));
	},
	nonoptional(params) {
		return nonoptional(this, params);
	},
	array() {
		return array(this);
	},
	or(arg) {
		return union([this, arg]);
	},
	and(arg) {
		return intersection(this, arg);
	},
	transform(tx) {
		return pipe(this, transform(tx));
	},
	default(d) {
		return _default(this, d);
	},
	prefault(d) {
		return prefault(this, d);
	},
	catch(params) {
		return _catch(this, params);
	},
	pipe(target) {
		return pipe(this, target);
	},
	readonly() {
		return readonly(this);
	},
	describe(description) {
		const cl = this.clone();
		globalRegistry.add(cl, { description });
		return cl;
	},
	meta(...args) {
		if (args.length === 0) return globalRegistry.get(this);
		const cl = this.clone();
		globalRegistry.add(cl, args[0]);
		return cl;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(fn, ...args) {
		return args.length === 0 ? fn(this) : fn(this, ...args);
	},
	get "~standard"() {
		return hide(this, "~standard", {
			...standardProps(this),
			jsonSchema: {
				input: createStandardJSONSchemaMethod(this, "input"),
				output: createStandardJSONSchemaMethod(this, "output")
			}
		});
	},
	set "~standard"(value) {
		own(this, "~standard", value);
	},
	parse: function _parse(data, params) {
		return parse(this, data, params, { callee: _parse });
	},
	parseAsync: async function _parseAsync(data, params) {
		return await parseAsync(this, data, params, { callee: _parseAsync });
	},
	safeParse(data, params) {
		return safeParse(this, data, params);
	},
	async safeParseAsync(data, params) {
		return safeParseAsync(this, data, params);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(value) {
		own(this, "spa", value);
	},
	validate(data, params) {
		return validate(this, data, params);
	},
	validateAsync(data, params) {
		return validateAsync$1(this, data, params);
	},
	encode: function _encode(data, params) {
		return encode(this, data, params, { callee: _encode });
	},
	decode: function _decode(data, params) {
		return decode(this, data, params, { callee: _decode });
	},
	encodeAsync: async function _encodeAsync(data, params) {
		return await encodeAsync(this, data, params, { callee: _encodeAsync });
	},
	decodeAsync: async function _decodeAsync(data, params) {
		return await decodeAsync(this, data, params, { callee: _decodeAsync });
	},
	safeEncode(data, params) {
		return safeEncode(this, data, params);
	},
	safeDecode(data, params) {
		return safeDecode(this, data, params);
	},
	async safeEncodeAsync(data, params) {
		return safeEncodeAsync(this, data, params);
	},
	async safeDecodeAsync(data, params) {
		return safeDecodeAsync(this, data, params);
	},
	toJSONSchema(params) {
		return createToJSONSchemaMethod(this, {})(params);
	},
	get description() {
		return globalRegistry.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
});
/** @internal */
var _ZodString = /*@__PURE__*/ $constructor("_ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /*@__PURE__*/ derived({
	format: (inst) => aggregateChecks(inst).format ?? null,
	minLength: (inst) => aggregateChecks(inst).minimum ?? null,
	maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
	regex(...args) {
		return this.check(/* @__PURE__ */ _regex(...args));
	},
	includes(...args) {
		return this.check(/* @__PURE__ */ _includes(...args));
	},
	startsWith(...args) {
		return this.check(/* @__PURE__ */ _startsWith(...args));
	},
	endsWith(...args) {
		return this.check(/* @__PURE__ */ _endsWith(...args));
	},
	min(...args) {
		return this.check(/* @__PURE__ */ _minLength(...args));
	},
	max(...args) {
		return this.check(/* @__PURE__ */ _maxLength(...args));
	},
	length(...args) {
		return this.check(/* @__PURE__ */ _length(...args));
	},
	nonempty(...args) {
		return this.check(/* @__PURE__ */ _minLength(1, ...args));
	},
	lowercase(params) {
		return this.check(/* @__PURE__ */ _lowercase(params));
	},
	uppercase(params) {
		return this.check(/* @__PURE__ */ _uppercase(params));
	},
	trim() {
		return this.check(/* @__PURE__ */ _trim());
	},
	normalize(...args) {
		return this.check(/* @__PURE__ */ _normalize(...args));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ _toLowerCase());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ _toUpperCase());
	},
	slugify() {
		return this.check(/* @__PURE__ */ _slugify());
	}
}));
var ZodString$1 = /*@__PURE__*/ $constructor("ZodString", (inst, def) => {
	$ZodString.init(inst, def);
	_ZodString.init(inst, def);
}, {
	email(params) {
		return this.check(/* @__PURE__ */ _email(ZodEmail, params));
	},
	url(params) {
		return this.check(/* @__PURE__ */ _url(ZodURL, params));
	},
	jwt(params) {
		return this.check(/* @__PURE__ */ _jwt(ZodJWT, params));
	},
	emoji(params) {
		return this.check(/* @__PURE__ */ _emoji(ZodEmoji, params));
	},
	guid(params) {
		return this.check(/* @__PURE__ */ _guid(ZodGUID, params));
	},
	uuid(params) {
		return this.check(/* @__PURE__ */ _uuid(ZodUUID, params));
	},
	uuidv4(params) {
		return this.check(/* @__PURE__ */ _uuidv4(ZodUUID, params));
	},
	uuidv6(params) {
		return this.check(/* @__PURE__ */ _uuidv6(ZodUUID, params));
	},
	uuidv7(params) {
		return this.check(/* @__PURE__ */ _uuidv7(ZodUUID, params));
	},
	nanoid(params) {
		return this.check(/* @__PURE__ */ _nanoid(ZodNanoID, params));
	},
	cuid(params) {
		return this.check(/* @__PURE__ */ _cuid(ZodCUID, params));
	},
	cuid2(params) {
		return this.check(/* @__PURE__ */ _cuid2(ZodCUID2, params));
	},
	ulid(params) {
		return this.check(/* @__PURE__ */ _ulid(ZodULID, params));
	},
	base64(params) {
		return this.check(/* @__PURE__ */ _base64(ZodBase64, params));
	},
	base64url(params) {
		return this.check(/* @__PURE__ */ _base64url(ZodBase64URL, params));
	},
	xid(params) {
		return this.check(/* @__PURE__ */ _xid(ZodXID, params));
	},
	ksuid(params) {
		return this.check(/* @__PURE__ */ _ksuid(ZodKSUID, params));
	},
	ipv4(params) {
		return this.check(/* @__PURE__ */ _ipv4(ZodIPv4, params));
	},
	ipv6(params) {
		return this.check(/* @__PURE__ */ _ipv6(ZodIPv6, params));
	},
	cidrv4(params) {
		return this.check(/* @__PURE__ */ _cidrv4(ZodCIDRv4, params));
	},
	cidrv6(params) {
		return this.check(/* @__PURE__ */ _cidrv6(ZodCIDRv6, params));
	},
	e164(params) {
		return this.check(/* @__PURE__ */ _e164(ZodE164, params));
	},
	datetime(params) {
		return this.check(/* @__PURE__ */ _isoDateTime(ZodISODateTime, params));
	},
	date(params) {
		return this.check(/* @__PURE__ */ _isoDate(ZodISODate, params));
	},
	time(params) {
		return this.check(/* @__PURE__ */ _isoTime(ZodISOTime, params));
	},
	duration(params) {
		return this.check(/* @__PURE__ */ _isoDuration(ZodISODuration, params));
	}
});
function string(params) {
	return /* @__PURE__ */ _string(ZodString$1, params);
}
var ZodStringFormat = /*@__PURE__*/ $constructor("ZodStringFormat", (inst, def) => {
	$ZodStringFormat.init(inst, def);
	_ZodString.init(inst, def);
});
var ZodISODateTime = /*@__PURE__*/ $constructor("ZodISODateTime", (inst, def) => {
	$ZodISODateTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISODate = /*@__PURE__*/ $constructor("ZodISODate", (inst, def) => {
	$ZodISODate.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISOTime = /*@__PURE__*/ $constructor("ZodISOTime", (inst, def) => {
	$ZodISOTime.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodISODuration = /*@__PURE__*/ $constructor("ZodISODuration", (inst, def) => {
	$ZodISODuration.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodEmail = /*@__PURE__*/ $constructor("ZodEmail", (inst, def) => {
	$ZodEmail.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodGUID = /*@__PURE__*/ $constructor("ZodGUID", (inst, def) => {
	$ZodGUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodUUID = /*@__PURE__*/ $constructor("ZodUUID", (inst, def) => {
	$ZodUUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodURL = /*@__PURE__*/ $constructor("ZodURL", (inst, def) => {
	$ZodURL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodEmoji = /*@__PURE__*/ $constructor("ZodEmoji", (inst, def) => {
	$ZodEmoji.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodNanoID = /*@__PURE__*/ $constructor("ZodNanoID", (inst, def) => {
	$ZodNanoID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
/**
* @deprecated CUID v1 is deprecated by its authors due to information leakage
* (timestamps embedded in the id). Use {@link ZodCUID2} instead.
* See https://github.com/paralleldrive/cuid.
*/
var ZodCUID = /*@__PURE__*/ $constructor("ZodCUID", (inst, def) => {
	$ZodCUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /*@__PURE__*/ $constructor("ZodCUID2", (inst, def) => {
	$ZodCUID2.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodULID = /*@__PURE__*/ $constructor("ZodULID", (inst, def) => {
	$ZodULID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodXID = /*@__PURE__*/ $constructor("ZodXID", (inst, def) => {
	$ZodXID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodKSUID = /*@__PURE__*/ $constructor("ZodKSUID", (inst, def) => {
	$ZodKSUID.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /*@__PURE__*/ $constructor("ZodIPv4", (inst, def) => {
	$ZodIPv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /*@__PURE__*/ $constructor("ZodIPv6", (inst, def) => {
	$ZodIPv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /*@__PURE__*/ $constructor("ZodCIDRv4", (inst, def) => {
	$ZodCIDRv4.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /*@__PURE__*/ $constructor("ZodCIDRv6", (inst, def) => {
	$ZodCIDRv6.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodBase64 = /*@__PURE__*/ $constructor("ZodBase64", (inst, def) => {
	$ZodBase64.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /*@__PURE__*/ $constructor("ZodBase64URL", (inst, def) => {
	$ZodBase64URL.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodE164 = /*@__PURE__*/ $constructor("ZodE164", (inst, def) => {
	$ZodE164.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodJWT = /*@__PURE__*/ $constructor("ZodJWT", (inst, def) => {
	$ZodJWT.init(inst, def);
	ZodStringFormat.init(inst, def);
});
var ZodNumber$1 = /*@__PURE__*/ $constructor("ZodNumber", (inst, def) => {
	$ZodNumber.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
	inst.isFinite = true;
}, /*@__PURE__*/ derived({
	minValue: (inst) => {
		const { minimum, exclusiveMinimum } = aggregateChecks(inst);
		return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
	},
	maxValue: (inst) => {
		const { maximum, exclusiveMaximum } = aggregateChecks(inst);
		return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
	},
	isInt: (inst) => {
		const { isInt, multipleOf } = aggregateChecks(inst);
		return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
	},
	format: (inst) => aggregateChecks(inst).format ?? null
}, {
	gt(value, params) {
		return this.check(/* @__PURE__ */ _gt(value, params));
	},
	gte(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	min(value, params) {
		return this.check(/* @__PURE__ */ _gte(value, params));
	},
	lt(value, params) {
		return this.check(/* @__PURE__ */ _lt(value, params));
	},
	lte(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	max(value, params) {
		return this.check(/* @__PURE__ */ _lte(value, params));
	},
	int(params) {
		return this.check(int(params));
	},
	safe(params) {
		return this.check(int(params));
	},
	positive(params) {
		return this.check(/* @__PURE__ */ _gt(0, params));
	},
	nonnegative(params) {
		return this.check(/* @__PURE__ */ _gte(0, params));
	},
	negative(params) {
		return this.check(/* @__PURE__ */ _lt(0, params));
	},
	nonpositive(params) {
		return this.check(/* @__PURE__ */ _lte(0, params));
	},
	multipleOf(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	step(value, params) {
		return this.check(/* @__PURE__ */ _multipleOf(value, params));
	},
	finite() {
		return this;
	}
}));
function number(params) {
	return /* @__PURE__ */ _number(ZodNumber$1, params);
}
var ZodNumberFormat = /*@__PURE__*/ $constructor("ZodNumberFormat", (inst, def) => {
	$ZodNumberFormat.init(inst, def);
	ZodNumber$1.init(inst, def);
});
function int(params) {
	return /* @__PURE__ */ _int(ZodNumberFormat, params);
}
var ZodUnknown$1 = /*@__PURE__*/ $constructor("ZodUnknown", (inst, def) => {
	$ZodUnknown.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => void 0;
});
function unknown() {
	return /* @__PURE__ */ _unknown(ZodUnknown$1);
}
var ZodNever$1 = /*@__PURE__*/ $constructor("ZodNever", (inst, def) => {
	$ZodNever.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
	return /* @__PURE__ */ _never(ZodNever$1, params);
}
var ZodArray$1 = /*@__PURE__*/ $constructor("ZodArray", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodArray.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
	inst.element = def.element;
}, {
	min(n, params) {
		return this.check(/* @__PURE__ */ _minLength(n, params));
	},
	nonempty(params) {
		return this.check(/* @__PURE__ */ _minLength(1, params));
	},
	max(n, params) {
		return this.check(/* @__PURE__ */ _maxLength(n, params));
	},
	length(n, params) {
		return this.check(/* @__PURE__ */ _length(n, params));
	},
	unwrap() {
		return this.element;
	}
});
function array(element, params) {
	return /* @__PURE__ */ _array(ZodArray$1, element, params);
}
var ZodObject$1 = /*@__PURE__*/ $constructor("ZodObject", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodObjectJIT.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
	installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
	keyof() {
		return _enum(Object.keys(this._zod.def.shape));
	},
	catchall(catchall) {
		return this.clone(mergeDefs(this._zod.def, { catchall }));
	},
	passthrough() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	loose() {
		return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
	},
	strict() {
		return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
	},
	strip() {
		return this.clone(mergeDefs(this._zod.def, { catchall: void 0 }));
	},
	extend(incoming) {
		return extend(this, incoming);
	},
	safeExtend(incoming) {
		return safeExtend(this, incoming);
	},
	merge(other) {
		return merge(this, other);
	},
	pick(mask) {
		return pick(this, mask);
	},
	omit(mask) {
		return omit(this, mask);
	},
	partial(...args) {
		return partial(ZodOptional$1, this, args[0]);
	},
	exactPartial(...args) {
		return partial(ZodExactOptional, this, args[0], "exactPartial");
	},
	required(...args) {
		return required(ZodNonOptional, this, args[0]);
	}
});
function object(shape, params) {
	return new ZodObject$1({
		type: "object",
		shape: shape ?? {},
		...normalizeParams(params)
	});
}
var ZodUnion$1 = /*@__PURE__*/ $constructor("ZodUnion", (inst, def) => {
	$ZodUnion.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
	inst.options = def.options;
});
function union(options, params) {
	return new ZodUnion$1({
		type: "union",
		options,
		...normalizeParams(params)
	});
}
var ZodIntersection$1 = /*@__PURE__*/ $constructor("ZodIntersection", (inst, def) => {
	$ZodIntersection.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
	return new ZodIntersection$1({
		type: "intersection",
		left,
		right
	});
}
var ZodEnum$1 = /*@__PURE__*/ $constructor("ZodEnum", (inst, def) => {
	$ZodEnum.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
	inst.enum = def.entries;
	inst.options = [...inst._zod.values];
	const keys = new Set(Object.keys(def.entries));
	inst.extract = (values, params) => {
		const newEntries = {};
		for (const value of values) if (keys.has(value)) newEntries[value] = def.entries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum$1({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
	inst.exclude = (values, params) => {
		const newEntries = { ...def.entries };
		for (const value of values) if (keys.has(value)) delete newEntries[value];
		else throw new Error(`Key ${value} not found in enum`);
		return new ZodEnum$1({
			...def,
			checks: [],
			...normalizeParams(params),
			entries: newEntries
		});
	};
});
function _enum(values, params) {
	return new ZodEnum$1({
		type: "enum",
		entries: Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values,
		...normalizeParams(params)
	});
}
var ZodTransform = /*@__PURE__*/ $constructor("ZodTransform", (inst, def) => {
	_ensureDefaultMemoizer();
	$ZodTransform.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
	inst._zod.parse = (payload, _ctx) => {
		if (_ctx.direction === "backward") throw new $ZodEncodeError(inst.constructor.name);
		payload.addIssue = (issue$1) => {
			if (typeof issue$1 === "string") payload.issues.push(issue(issue$1, payload.value, def));
			else {
				const _issue = issue$1;
				if (_issue.fatal) _issue.continue = false;
				_issue.code ?? (_issue.code = "custom");
				if (!("input" in _issue)) _issue.input = payload.value;
				_issue.inst ?? (_issue.inst = inst);
				payload.issues.push(issue(_issue));
			}
		};
		const output = def.transform(payload.value, payload);
		if (output instanceof Promise) return output.then((output) => {
			payload.value = output;
			return payload;
		});
		payload.value = output;
		return payload;
	};
});
function transform(fn) {
	return new ZodTransform({
		type: "transform",
		transform: fn
	});
}
var ZodOptional$1 = /*@__PURE__*/ $constructor("ZodOptional", (inst, def) => {
	$ZodOptional.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
	return new ZodOptional$1({
		type: "optional",
		innerType
	});
}
var ZodExactOptional = /*@__PURE__*/ $constructor("ZodExactOptional", (inst, def) => {
	$ZodExactOptional.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
	return new ZodExactOptional({
		type: "optional",
		innerType
	});
}
var ZodNullable$1 = /*@__PURE__*/ $constructor("ZodNullable", (inst, def) => {
	$ZodNullable.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
	return new ZodNullable$1({
		type: "nullable",
		innerType
	});
}
var ZodDefault$1 = /*@__PURE__*/ $constructor("ZodDefault", (inst, def) => {
	$ZodDefault.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
	return new ZodDefault$1({
		type: "default",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
var ZodPrefault = /*@__PURE__*/ $constructor("ZodPrefault", (inst, def) => {
	$ZodPrefault.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
	return new ZodPrefault({
		type: "prefault",
		innerType,
		get defaultValue() {
			return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
		}
	});
}
var ZodNonOptional = /*@__PURE__*/ $constructor("ZodNonOptional", (inst, def) => {
	$ZodNonOptional.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
	return new ZodNonOptional({
		type: "nonoptional",
		innerType,
		...normalizeParams(params)
	});
}
var ZodCatch$1 = /*@__PURE__*/ $constructor("ZodCatch", (inst, def) => {
	$ZodCatch.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
	inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
	return new ZodCatch$1({
		type: "catch",
		innerType,
		catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
	});
}
var ZodPipe = /*@__PURE__*/ $constructor("ZodPipe", (inst, def) => {
	$ZodPipe.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
	inst.in = def.in;
	inst.out = def.out;
});
function pipe(in_, out) {
	return new ZodPipe({
		type: "pipe",
		in: in_,
		out
	});
}
var ZodReadonly$1 = /*@__PURE__*/ $constructor("ZodReadonly", (inst, def) => {
	$ZodReadonly.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
	inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
	return new ZodReadonly$1({
		type: "readonly",
		innerType
	});
}
var ZodCustom = /*@__PURE__*/ $constructor("ZodCustom", (inst, def) => {
	$ZodCustom.init(inst, def);
	ZodType$1.init(inst, def);
	inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
	return /* @__PURE__ */ _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
	return /* @__PURE__ */ _superRefine(fn, params);
}
//#endregion
//#region ../worldcraft/src/types/mcp-foreshadowing.ts
var ChapterRangeSchema = object({
	start: number().int().nonnegative(),
	end: number().int().nonnegative()
});
object({
	worldId: string().uuid(),
	manuscriptId: string().uuid(),
	chapterRange: ChapterRangeSchema
});
object({
	unresolvedPointers: array(object({
		id: string(),
		description: string(),
		suggestedResolution: string().optional(),
		confidence: number().min(0).max(1)
	})),
	recoveryRate: number().min(0).max(1)
});
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var ctor = payload._result, thenable = ctor();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.0";
}));
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/cjs/react.development.js
/**
* @license React
* react.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_development = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	"production" !== process.env.NODE_ENV && (function() {
		function defineDeprecationWarning(methodName, info) {
			Object.defineProperty(Component.prototype, methodName, { get: function() {
				console.warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
			} });
		}
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		function warnNoop(publicInstance, callerName) {
			publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
			var warningKey = publicInstance + "." + callerName;
			didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, publicInstance), didWarnStateUpdateForUnmountedComponent[warningKey] = !0);
		}
		function Component(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function ComponentDummy() {}
		function PureComponent(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function noop() {}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function cloneAndReplaceKey(oldElement, newKey) {
			newKey = ReactElement(oldElement.type, newKey, oldElement.props, oldElement._owner, oldElement._debugStack, oldElement._debugTask);
			oldElement._store && (newKey._store.validated = oldElement._store.validated);
			return newKey;
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		function escape(key) {
			var escaperLookup = {
				"=": "=0",
				":": "=2"
			};
			return "$" + key.replace(/[=:]/g, function(match) {
				return escaperLookup[match];
			});
		}
		function getElementKey(element, index) {
			return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
		}
		function resolveThenable(thenable) {
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
				default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
					"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
				}, function(error) {
					"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				})), thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
			}
			throw thenable;
		}
		function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
			var type = typeof children;
			if ("undefined" === type || "boolean" === type) children = null;
			var invokeCallback = !1;
			if (null === children) invokeCallback = !0;
			else switch (type) {
				case "bigint":
				case "string":
				case "number":
					invokeCallback = !0;
					break;
				case "object": switch (children.$$typeof) {
					case REACT_ELEMENT_TYPE:
					case REACT_PORTAL_TYPE:
						invokeCallback = !0;
						break;
					case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
				}
			}
			if (invokeCallback) {
				invokeCallback = children;
				callback = callback(invokeCallback);
				var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
				isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
					return c;
				})) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + childKey), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
				return 1;
			}
			invokeCallback = 0;
			childKey = "" === nameSoFar ? "." : nameSoFar + ":";
			if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if (i = getIteratorFn(children), "function" === typeof i) for (i === children.entries && (didWarnAboutMaps || console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."), didWarnAboutMaps = !0), children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if ("object" === type) {
				if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
				array = String(children);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
			}
			return invokeCallback;
		}
		function mapChildren(children, func, context) {
			if (null == children) return children;
			var result = [], count = 0;
			mapIntoArray(children, result, "", "", function(child) {
				return func.call(context, child, count++);
			});
			return result;
		}
		function lazyInitializer(payload) {
			if (-1 === payload._status) {
				var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
				null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve, reject) {
					resolveDebugValue = resolve;
					rejectDebugValue = reject;
				}));
				ioInfo = payload._result;
				var thenable = ioInfo();
				thenable.then(function(moduleObject) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 1;
						payload._result = moduleObject;
						var _ioInfo = payload._ioInfo;
						if (null != _ioInfo) {
							_ioInfo.end = performance.now();
							var debugValue = null == moduleObject ? void 0 : moduleObject.default;
							resolveDebugValue(debugValue);
							_ioInfo.value.status = "fulfilled";
							_ioInfo.value.value = debugValue;
						}
						void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
					}
				}, function(error) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 2;
						payload._result = error;
						var _ioInfo2 = payload._ioInfo;
						null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
						void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
					}
				});
				ioInfo = payload._ioInfo;
				if (null != ioInfo) {
					var displayName = thenable.displayName;
					"string" === typeof displayName && (ioInfo.name = displayName);
				}
				-1 === payload._status && (payload._status = 0, payload._result = thenable);
			}
			if (1 === payload._status) return ioInfo = payload._result, void 0 === ioInfo && console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", ioInfo), "default" in ioInfo || console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", ioInfo), ioInfo.default;
			throw payload._result;
		}
		function resolveDispatcher() {
			var dispatcher = ReactSharedInternals.H;
			null === dispatcher && console.error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
			return dispatcher;
		}
		function releaseAsyncTransition() {
			ReactSharedInternals.asyncTransitions--;
		}
		function startTransition(scope) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			currentTransition._updatedFibers = /* @__PURE__ */ new Set();
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
			} catch (error) {
				reportGlobalError(error);
			} finally {
				null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function addTransitionType(type) {
			var transition = ReactSharedInternals.T;
			if (null !== transition) {
				var transitionTypes = transition.types;
				null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
			} else 0 === ReactSharedInternals.asyncTransitions && console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."), startTransition(addTransitionType.bind(null, type));
		}
		function enqueueTask(task) {
			if (null === enqueueTaskImpl) try {
				var requireString = ("require" + Math.random()).slice(0, 7);
				enqueueTaskImpl = (module && module[requireString]).call(module, "timers").setImmediate;
			} catch (_err) {
				enqueueTaskImpl = function(callback) {
					!1 === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = !0, "undefined" === typeof MessageChannel && console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));
					var channel = new MessageChannel();
					channel.port1.onmessage = callback;
					channel.port2.postMessage(void 0);
				};
			}
			return enqueueTaskImpl(task);
		}
		function aggregateErrors(errors) {
			return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
		}
		function popActScope(prevActQueue, prevActScopeDepth) {
			prevActScopeDepth !== actScopeDepth - 1 && console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
			actScopeDepth = prevActScopeDepth;
		}
		function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
			var queue = ReactSharedInternals.actQueue;
			if (null !== queue) if (0 !== queue.length) try {
				flushActQueue(queue);
				enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
				});
				return;
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			else ReactSharedInternals.actQueue = null;
			0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
		}
		function flushActQueue(queue) {
			if (!isFlushing) {
				isFlushing = !0;
				var i = 0;
				try {
					for (; i < queue.length; i++) {
						var callback = queue[i];
						do {
							ReactSharedInternals.didUsePromise = !1;
							var continuation = callback(!1);
							if (null !== continuation) {
								if (ReactSharedInternals.didUsePromise) {
									queue[i] = callback;
									queue.splice(0, i);
									return;
								}
								callback = continuation;
							} else break;
						} while (1);
					}
					queue.length = 0;
				} catch (error) {
					queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
				} finally {
					isFlushing = !1;
				}
			}
		}
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
			isMounted: function() {
				return !1;
			},
			enqueueForceUpdate: function(publicInstance) {
				warnNoop(publicInstance, "forceUpdate");
			},
			enqueueReplaceState: function(publicInstance) {
				warnNoop(publicInstance, "replaceState");
			},
			enqueueSetState: function(publicInstance) {
				warnNoop(publicInstance, "setState");
			}
		}, assign = Object.assign, emptyObject = {};
		Object.freeze(emptyObject);
		Component.prototype.isReactComponent = {};
		Component.prototype.setState = function(partialState, callback) {
			if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
			this.updater.enqueueSetState(this, partialState, callback, "setState");
		};
		Component.prototype.forceUpdate = function(callback) {
			this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		};
		var deprecatedAPIs = {
			isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
			replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
		};
		for (fnName in deprecatedAPIs) deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
		ComponentDummy.prototype = Component.prototype;
		deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
		deprecatedAPIs.constructor = PureComponent;
		assign(deprecatedAPIs, Component.prototype);
		deprecatedAPIs.isPureReactComponent = !0;
		var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
			H: null,
			A: null,
			T: null,
			S: null,
			actQueue: null,
			asyncTransitions: 0,
			isBatchingLegacy: !1,
			didScheduleLegacyUpdate: !1,
			didUsePromise: !1,
			thrownErrors: [],
			getCurrentStack: null,
			recentlyCreatedOwnerStacks: 0
		}, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		deprecatedAPIs = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(deprecatedAPIs, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutMaps = !1, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		}, didWarnAboutMessageChannel = !1, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = !1, isFlushing = !1, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
			queueMicrotask(function() {
				return queueMicrotask(callback);
			});
		} : enqueueTask;
		deprecatedAPIs = Object.freeze({
			__proto__: null,
			c: function(size) {
				return resolveDispatcher().useMemoCache(size);
			}
		});
		var fnName = {
			map: mapChildren,
			forEach: function(children, forEachFunc, forEachContext) {
				mapChildren(children, function() {
					forEachFunc.apply(this, arguments);
				}, forEachContext);
			},
			count: function(children) {
				var n = 0;
				mapChildren(children, function() {
					n++;
				});
				return n;
			},
			toArray: function(children) {
				return mapChildren(children, function(child) {
					return child;
				}) || [];
			},
			only: function(children) {
				if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
				return children;
			}
		};
		exports.Activity = REACT_ACTIVITY_TYPE;
		exports.Children = fnName;
		exports.Component = Component;
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.Profiler = REACT_PROFILER_TYPE;
		exports.PureComponent = PureComponent;
		exports.StrictMode = REACT_STRICT_MODE_TYPE;
		exports.Suspense = REACT_SUSPENSE_TYPE;
		exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
		exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
		exports.__COMPILER_RUNTIME = deprecatedAPIs;
		exports.act = function(callback) {
			var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
			actScopeDepth++;
			var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = !1;
			try {
				var result = callback();
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			if (0 < ReactSharedInternals.thrownErrors.length) throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			if (null !== result && "object" === typeof result && "function" === typeof result.then) {
				var thenable = result;
				queueSeveralMicrotasks(function() {
					didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"));
				});
				return { then: function(resolve, reject) {
					didAwaitActCall = !0;
					thenable.then(function(returnValue) {
						popActScope(prevActQueue, prevActScopeDepth);
						if (0 === prevActScopeDepth) {
							try {
								flushActQueue(queue), enqueueTask(function() {
									return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
								});
							} catch (error$0) {
								ReactSharedInternals.thrownErrors.push(error$0);
							}
							if (0 < ReactSharedInternals.thrownErrors.length) {
								var _thrownError = aggregateErrors(ReactSharedInternals.thrownErrors);
								ReactSharedInternals.thrownErrors.length = 0;
								reject(_thrownError);
							}
						} else resolve(returnValue);
					}, function(error) {
						popActScope(prevActQueue, prevActScopeDepth);
						0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
					});
				} };
			}
			var returnValue$jscomp$0 = result;
			popActScope(prevActQueue, prevActScopeDepth);
			0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
				didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"));
			}), ReactSharedInternals.actQueue = null);
			if (0 < ReactSharedInternals.thrownErrors.length) throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			return { then: function(resolve, reject) {
				didAwaitActCall = !0;
				0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue$jscomp$0, resolve, reject);
				})) : resolve(returnValue$jscomp$0);
			} };
		};
		exports.addTransitionType = addTransitionType;
		exports.cache = function(fn) {
			return function() {
				return fn.apply(null, arguments);
			};
		};
		exports.cacheSignal = function() {
			return null;
		};
		exports.captureOwnerStack = function() {
			var getCurrentStack = ReactSharedInternals.getCurrentStack;
			return null === getCurrentStack ? null : getCurrentStack();
		};
		exports.cloneElement = function(element, config, children) {
			if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
			var props = assign({}, element.props), key = element.key, owner = element._owner;
			if (null != config) {
				var JSCompiler_inline_result;
				a: {
					if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(config, "ref").get) && JSCompiler_inline_result.isReactWarning) {
						JSCompiler_inline_result = !1;
						break a;
					}
					JSCompiler_inline_result = void 0 !== config.ref;
				}
				JSCompiler_inline_result && (owner = getOwner());
				hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
				for (propName in config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
			}
			var propName = arguments.length - 2;
			if (1 === propName) props.children = children;
			else if (1 < propName) {
				JSCompiler_inline_result = Array(propName);
				for (var i = 0; i < propName; i++) JSCompiler_inline_result[i] = arguments[i + 2];
				props.children = JSCompiler_inline_result;
			}
			props = ReactElement(element.type, key, props, owner, element._debugStack, element._debugTask);
			for (key = 2; key < arguments.length; key++) validateChildKeys(arguments[key]);
			return props;
		};
		exports.createContext = function(defaultValue) {
			defaultValue = {
				$$typeof: REACT_CONTEXT_TYPE,
				_currentValue: defaultValue,
				_currentValue2: defaultValue,
				_threadCount: 0,
				Provider: null,
				Consumer: null
			};
			defaultValue.Provider = defaultValue;
			defaultValue.Consumer = {
				$$typeof: REACT_CONSUMER_TYPE,
				_context: defaultValue
			};
			defaultValue._currentRenderer = null;
			defaultValue._currentRenderer2 = null;
			return defaultValue;
		};
		exports.createElement = function(type, config, children) {
			for (var i = 2; i < arguments.length; i++) validateChildKeys(arguments[i]);
			var propName;
			i = {};
			var key = null;
			if (null != config) for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = !0, console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
			var childrenLength = arguments.length - 2;
			if (1 === childrenLength) i.children = children;
			else if (1 < childrenLength) {
				for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++) childArray[_i] = arguments[_i + 2];
				Object.freeze && Object.freeze(childArray);
				i.children = childArray;
			}
			if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === i[propName] && (i[propName] = childrenLength[propName]);
			key && defineKeyPropWarningGetter(i, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			(propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
			return ReactElement(type, key, i, getOwner(), childrenLength, propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.createRef = function() {
			var refObject = { current: null };
			Object.seal(refObject);
			return refObject;
		};
		exports.forwardRef = function(render) {
			null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).") : "function" !== typeof render ? console.error("forwardRef requires a render function but was given %s.", null === render ? "null" : typeof render) : 0 !== render.length && 2 !== render.length && console.error("forwardRef render functions accept exactly two parameters: props and ref. %s", 1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
			null != render && null != render.defaultProps && console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");
			var elementType = {
				$$typeof: REACT_FORWARD_REF_TYPE,
				render
			}, ownName;
			Object.defineProperty(elementType, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
				}
			});
			return elementType;
		};
		exports.isValidElement = isValidElement;
		exports.lazy = function(ctor) {
			ctor = {
				_status: -1,
				_result: ctor
			};
			var lazyType = {
				$$typeof: REACT_LAZY_TYPE,
				_payload: ctor,
				_init: lazyInitializer
			}, ioInfo = {
				name: "lazy",
				start: -1,
				end: -1,
				value: null,
				owner: null,
				debugStack: Error("react-stack-top-frame"),
				debugTask: console.createTask ? console.createTask("lazy()") : null
			};
			ctor._ioInfo = ioInfo;
			lazyType._debugInfo = [{ awaited: ioInfo }];
			return lazyType;
		};
		exports.memo = function(type, compare) {
			type ?? console.error("memo: The first argument must be a component. Instead received: %s", null === type ? "null" : typeof type);
			compare = {
				$$typeof: REACT_MEMO_TYPE,
				type,
				compare: void 0 === compare ? null : compare
			};
			var ownName;
			Object.defineProperty(compare, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
				}
			});
			return compare;
		};
		exports.startTransition = startTransition;
		exports.unstable_useCacheRefresh = function() {
			return resolveDispatcher().useCacheRefresh();
		};
		exports.use = function(usable) {
			return resolveDispatcher().use(usable);
		};
		exports.useActionState = function(action, initialState, permalink) {
			return resolveDispatcher().useActionState(action, initialState, permalink);
		};
		exports.useCallback = function(callback, deps) {
			return resolveDispatcher().useCallback(callback, deps);
		};
		exports.useContext = function(Context) {
			var dispatcher = resolveDispatcher();
			Context.$$typeof === REACT_CONSUMER_TYPE && console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?");
			return dispatcher.useContext(Context);
		};
		exports.useDebugValue = function(value, formatterFn) {
			return resolveDispatcher().useDebugValue(value, formatterFn);
		};
		exports.useDeferredValue = function(value, initialValue) {
			return resolveDispatcher().useDeferredValue(value, initialValue);
		};
		exports.useEffect = function(create, deps) {
			create ?? console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useEffect(create, deps);
		};
		exports.useEffectEvent = function(callback) {
			return resolveDispatcher().useEffectEvent(callback);
		};
		exports.useId = function() {
			return resolveDispatcher().useId();
		};
		exports.useImperativeHandle = function(ref, create, deps) {
			return resolveDispatcher().useImperativeHandle(ref, create, deps);
		};
		exports.useInsertionEffect = function(create, deps) {
			create ?? console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useInsertionEffect(create, deps);
		};
		exports.useLayoutEffect = function(create, deps) {
			create ?? console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useLayoutEffect(create, deps);
		};
		exports.useMemo = function(create, deps) {
			return resolveDispatcher().useMemo(create, deps);
		};
		exports.useOptimistic = function(passthrough, reducer) {
			return resolveDispatcher().useOptimistic(passthrough, reducer);
		};
		exports.useReducer = function(reducer, initialArg, init) {
			return resolveDispatcher().useReducer(reducer, initialArg, init);
		};
		exports.useRef = function(initialValue) {
			return resolveDispatcher().useRef(initialValue);
		};
		exports.useState = function(initialState) {
			return resolveDispatcher().useState(initialState);
		};
		exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
			return resolveDispatcher().useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
		};
		exports.useTransition = function() {
			return resolveDispatcher().useTransition();
		};
		exports.version = "19.3.0";
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
	})();
}));
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/index.js
var require_react = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_production();
	else module.exports = require_react_development();
}));
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/cjs/react-jsx-runtime.production.js
/**
* @license React
* react-jsx-runtime.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	function jsxProd(type, config, maybeKey) {
		var key = null;
		void 0 !== maybeKey && (key = "" + maybeKey);
		void 0 !== config.key && (key = "" + config.key);
		if ("key" in config) {
			maybeKey = {};
			for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
		} else maybeKey = config;
		config = maybeKey.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== config ? config : null,
			props: maybeKey
		};
	}
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.jsx = jsxProd;
	exports.jsxs = jsxProd;
}));
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/cjs/react-jsx-runtime.development.js
/**
* @license React
* react-jsx-runtime.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_jsx_runtime_development = /* @__PURE__ */ __commonJSMin(((exports) => {
	"production" !== process.env.NODE_ENV && (function() {
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function jsxDEVImpl(type, config, maybeKey, isStaticChildren, debugStack, debugTask) {
			var children = config.children;
			if (void 0 !== children) if (isStaticChildren) if (isArrayImpl(children)) {
				for (isStaticChildren = 0; isStaticChildren < children.length; isStaticChildren++) validateChildKeys(children[isStaticChildren]);
				Object.freeze && Object.freeze(children);
			} else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
			else validateChildKeys(children);
			if (hasOwnProperty.call(config, "key")) {
				children = getComponentNameFromType(type);
				var keys = Object.keys(config).filter(function(k) {
					return "key" !== k;
				});
				isStaticChildren = 0 < keys.length ? "{key: someKey, " + keys.join(": ..., ") + ": ...}" : "{key: someKey}";
				didWarnAboutKeySpread[children + isStaticChildren] || (keys = 0 < keys.length ? "{" + keys.join(": ..., ") + ": ...}" : "{}", console.error("A props object containing a \"key\" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />", isStaticChildren, children, keys, children), didWarnAboutKeySpread[children + isStaticChildren] = !0);
			}
			children = null;
			void 0 !== maybeKey && (checkKeyStringCoercion(maybeKey), children = "" + maybeKey);
			hasValidKey(config) && (checkKeyStringCoercion(config.key), children = "" + config.key);
			if ("key" in config) {
				maybeKey = {};
				for (var propName in config) "key" !== propName && (maybeKey[propName] = config[propName]);
			} else maybeKey = config;
			children && defineKeyPropWarningGetter(maybeKey, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			return ReactElement(type, children, maybeKey, getOwner(), debugStack, debugTask);
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		var React = require_react(), REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, hasOwnProperty = Object.prototype.hasOwnProperty, isArrayImpl = Array.isArray, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		React = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = React.react_stack_bottom_frame.bind(React, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutKeySpread = {};
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.jsx = function(type, config, maybeKey) {
			var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
			if (trackActualOwner) {
				var previousStackTraceLimit = Error.stackTraceLimit;
				Error.stackTraceLimit = 10;
				var debugStackDEV = Error("react-stack-top-frame");
				Error.stackTraceLimit = previousStackTraceLimit;
			} else debugStackDEV = unknownOwnerDebugStack;
			return jsxDEVImpl(type, config, maybeKey, !1, debugStackDEV, trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.jsxs = function(type, config, maybeKey) {
			var trackActualOwner = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++;
			if (trackActualOwner) {
				var previousStackTraceLimit = Error.stackTraceLimit;
				Error.stackTraceLimit = 10;
				var debugStackDEV = Error("react-stack-top-frame");
				Error.stackTraceLimit = previousStackTraceLimit;
			} else debugStackDEV = unknownOwnerDebugStack;
			return jsxDEVImpl(type, config, maybeKey, !0, debugStackDEV, trackActualOwner ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
	})();
}));
//#endregion
//#region ../node_modules/.pnpm/react@19.3.0/node_modules/react/jsx-runtime.js
var require_jsx_runtime = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_jsx_runtime_production();
	else module.exports = require_react_jsx_runtime_development();
}));
require_react();
require_jsx_runtime();
//#endregion
//#region src/core/editor/DemonstrativeOveruseDetector.ts
/**
* DemonstrativeOveruseDetector - High-performance demonstrative (こそあど言葉) overuse and proximity duplicate linter.
*
* Detects frequent or repetitive demonstratives ("これ", "力はそれ", "あれ", "この", "その", "あの", "ここ", "そこ", "あそこ", etc.)
* in proximate context (same paragraph or within 2 preceding sentences).
* Generates warning diagnostics with exact position, target term, penalty scores, and suggestions to rephrase into concrete nouns.
*/
var DEFAULT_DEMONSTRATIVE_TERMS = [
	"これ",
	"それ",
	"あれ",
	"どれ",
	"この",
	"その",
	"あの",
	"どの",
	"ここ",
	"そこ",
	"あそこ",
	"どこ",
	"こちら",
	"そちら",
	"あちら",
	"どちら",
	"こう",
	"そう",
	"ああ",
	"どう"
];
var DemonstrativeOveruseDetector = class {
	automaton = new AhoCorasickAutomaton();
	demonstratives;
	paragraphCountThreshold;
	paragraphDensityThreshold;
	consecutiveSentenceCountThreshold;
	sentenceWindowSize;
	paragraphPenaltyBase;
	proximityPenaltyBase;
	sameTermPenaltyBonus;
	constructor(options) {
		this.demonstratives = options?.demonstratives ?? DEFAULT_DEMONSTRATIVE_TERMS;
		this.paragraphCountThreshold = options?.paragraphCountThreshold ?? 3;
		this.paragraphDensityThreshold = options?.paragraphDensityThreshold ?? .05;
		this.consecutiveSentenceCountThreshold = options?.consecutiveSentenceCountThreshold ?? 3;
		this.sentenceWindowSize = options?.sentenceWindowSize ?? 3;
		this.paragraphPenaltyBase = options?.paragraphPenaltyBase ?? 15;
		this.proximityPenaltyBase = options?.proximityPenaltyBase ?? 10;
		this.sameTermPenaltyBonus = options?.sameTermPenaltyBonus ?? 20;
		this.buildAutomaton();
	}
	/**
	* Updates detector options dynamically.
	*/
	setOptions(options) {
		if (options.demonstratives !== void 0) this.demonstratives = options.demonstratives;
		if (options.paragraphCountThreshold !== void 0) this.paragraphCountThreshold = options.paragraphCountThreshold;
		if (options.paragraphDensityThreshold !== void 0) this.paragraphDensityThreshold = options.paragraphDensityThreshold;
		if (options.consecutiveSentenceCountThreshold !== void 0) this.consecutiveSentenceCountThreshold = options.consecutiveSentenceCountThreshold;
		if (options.sentenceWindowSize !== void 0) this.sentenceWindowSize = options.sentenceWindowSize;
		if (options.paragraphPenaltyBase !== void 0) this.paragraphPenaltyBase = options.paragraphPenaltyBase;
		if (options.proximityPenaltyBase !== void 0) this.proximityPenaltyBase = options.proximityPenaltyBase;
		if (options.sameTermPenaltyBonus !== void 0) this.sameTermPenaltyBonus = options.sameTermPenaltyBonus;
		this.buildAutomaton();
	}
	/**
	* Returns copy of active options.
	*/
	getOptions() {
		return {
			demonstratives: [...this.demonstratives],
			paragraphCountThreshold: this.paragraphCountThreshold,
			paragraphDensityThreshold: this.paragraphDensityThreshold,
			consecutiveSentenceCountThreshold: this.consecutiveSentenceCountThreshold,
			sentenceWindowSize: this.sentenceWindowSize,
			paragraphPenaltyBase: this.paragraphPenaltyBase,
			proximityPenaltyBase: this.proximityPenaltyBase,
			sameTermPenaltyBonus: this.sameTermPenaltyBonus
		};
	}
	buildAutomaton() {
		this.automaton = new AhoCorasickAutomaton();
		for (const term of this.demonstratives) this.automaton.addPattern(term, term);
		this.automaton.build();
	}
	/**
	* Filter out sub-matches where a shorter match is enclosed within a longer match (e.g., "そこ" inside "あそこ").
	*/
	filterOverlappingMatches(matches) {
		const sorted = [...matches].sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
		const kept = [];
		for (const match of sorted) if (!kept.some((k) => match.start >= k.start && match.end <= k.end)) kept.push(match);
		return kept.sort((a, b) => a.start - b.start);
	}
	/**
	* Helper to convert 0-indexed character offset into 1-indexed line and col.
	*/
	offsetToLineCol(text, offset) {
		const clamped = Math.max(0, Math.min(offset, text.length));
		const lines = text.slice(0, clamped).split("\n");
		return {
			line: lines.length,
			col: lines[lines.length - 1].length + 1
		};
	}
	/**
	* Validates if matched term is an authentic demonstrative pronoun/adnominal
	* and not an auxiliary suffix, conjunctive, or kanji compound.
	*/
	isValidDemonstrativeOccurrence(text, start, end, term) {
		const prevChar = start > 0 ? text[start - 1] : "";
		const nextChar = end < text.length ? text[end] : "";
		const rest = text.slice(start);
		if (/^[ァ-ヶーa-zA-Z0-9]/.test(prevChar)) return false;
		if (term === "それ") {
			if (/^それ(?:でも|から|ゆえ|故|とも|なら|では|なのに|どころか|ぞれ|ほど)/.test(rest)) return false;
			if (/^それに(?=[、。\s]|$)/.test(rest)) return false;
		}
		if (term === "あれ") {
			if (/^あれば/.test(rest)) return false;
		}
		if (term === "そう") {
			if (/^そうして/.test(rest)) return false;
			const beforeSpan = text.slice(Math.max(0, start - 4), start);
			if (/(?:あり|なし|なさ|よさ|でき|見え|聞え|寒|暑|嬉し|悲し|痛|重|軽|難し|易し|降|吹き|泣き|笑い|られ|させ)$/.test(beforeSpan)) return false;
			if (/^[ぁ-ん一-龠々]/.test(prevChar) && !/^[はがをにへでともやてば]$/.test(prevChar) && (nextChar === "" || /^[。、！？!?」』）\sと]/.test(nextChar))) return false;
		}
		if (term === "ここ") {
			if (start >= 1 && text.slice(start - 1, start + 3) === "そこここ" || start >= 2 && text.slice(start - 2, start + 2) === "そこここ") return false;
			if (/^ここ(?:ち|ろ|の)/.test(rest)) return false;
		}
		if (term === "そこ") {
			if (text.slice(start, start + 4) === "そこここ") return false;
			if (/^そこ(?:ね|な)/.test(rest)) return false;
		}
		if (term === "この") {
			if (/^この[みむめま]/.test(rest)) return false;
		}
		if (term === "どう") {
			if (/^どう(?:か|ぞ|せ|も|どう|にも|にか)/.test(rest)) return false;
		}
		if (term === "こう" || term === "どう" || term === "ああ") {
			if (/^[一-龠々]/.test(prevChar) || /^[一-龠々]/.test(nextChar)) return false;
		}
		return true;
	}
	/**
	* Extracts raw matches of demonstrative terms using fast Aho-Corasick automaton scan.
	* Excludes nested sub-term matches (e.g., "そこ" inside "あそこ") and non-demonstrative auxiliaries.
	*/
	extractDemonstratives(text) {
		if (!text) return [];
		const validMatches = this.automaton.search(text).filter((m) => this.isValidDemonstrativeOccurrence(text, m.start, m.end, m.keyword));
		return this.filterOverlappingMatches(validMatches);
	}
	/**
	* Primary detection method to analyze demonstrative overuse in proximate context.
	*/
	detect(text, options) {
		if (options?.isComposing || !text) return [];
		const rawMatches = this.extractDemonstratives(text);
		if (rawMatches.length === 0) return [];
		const paragraphBoundaries = [];
		const paragraphs = text.split("\n");
		let offset = 0;
		for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
			const pText = paragraphs[pIdx];
			paragraphBoundaries.push({
				index: pIdx,
				start: offset,
				end: offset + pText.length,
				text: pText
			});
			offset += pText.length + 1;
		}
		const sentenceBoundaries = [];
		let sIdx = 0;
		for (const p of paragraphBoundaries) {
			if (p.text.length === 0) continue;
			let sentenceStart = p.start;
			for (let i = 0; i < p.text.length; i++) {
				const char = p.text[i];
				const isDelimiter = char === "。" || char === "！" || char === "？" || char === "!" || char === "?";
				const isEnd = i === p.text.length - 1;
				if (isDelimiter || isEnd) {
					const sentenceEnd = p.start + i + 1;
					const sText = text.substring(sentenceStart, sentenceEnd);
					sentenceBoundaries.push({
						index: sIdx++,
						paragraphIndex: p.index,
						start: sentenceStart,
						end: sentenceEnd,
						text: sText
					});
					sentenceStart = sentenceEnd;
				}
			}
		}
		const matches = [];
		for (const m of rawMatches) {
			const p = paragraphBoundaries.find((pb) => m.start >= pb.start && m.start <= pb.end) ?? paragraphBoundaries[0];
			const s = sentenceBoundaries.find((sb) => m.start >= sb.start && m.start < sb.end) ?? {
				index: 0,
				paragraphIndex: p.index
			};
			matches.push({
				term: m.keyword,
				start: m.start,
				end: m.end,
				paragraphIndex: p.index,
				sentenceIndex: s.index
			});
		}
		const diagnosticsMap = /* @__PURE__ */ new Map();
		for (const pb of paragraphBoundaries) {
			if (!pb.text || pb.text.trim().length === 0) continue;
			const pMatches = matches.filter((m) => m.paragraphIndex === pb.index);
			const count = pMatches.length;
			const densityScore = pb.text.length > 0 ? count / pb.text.length : 0;
			const isShortDenseParagraph = pb.text.length <= 50 && count > 1 && densityScore >= this.paragraphDensityThreshold;
			const termMatchesMap = /* @__PURE__ */ new Map();
			for (const m of pMatches) {
				if (!termMatchesMap.has(m.term)) termMatchesMap.set(m.term, []);
				termMatchesMap.get(m.term).push(m);
			}
			for (const [, termMatches] of termMatchesMap.entries()) {
				if (termMatches.length < 2 && !isShortDenseParagraph) continue;
				for (let idx = 0; idx < termMatches.length; idx++) {
					const match = termMatches[idx];
					const isProximate = termMatches.some((other, oIdx) => {
						if (oIdx === idx) return false;
						return Math.abs(match.start - other.start) <= 30;
					});
					if (!isProximate && !isShortDenseParagraph) continue;
					let triggerReason = isShortDenseParagraph && termMatches.length < 2 ? "paragraph_overuse" : isProximate ? "same_term_repetition" : "paragraph_overuse";
					let penaltyScore = triggerReason === "same_term_repetition" ? this.paragraphPenaltyBase + this.sameTermPenaltyBonus : this.paragraphPenaltyBase;
					let from = match.start;
					let to = match.end;
					if (options?.displayMap) {
						from = options.displayMap.toDisplayOffset(from);
						to = options.displayMap.toDisplayOffset(to);
					}
					const { line, col } = this.offsetToLineCol(text, match.start);
					const key = `${from}-${to}`;
					diagnosticsMap.set(key, {
						from,
						to,
						line,
						col,
						severity: "warning",
						message: `【指示語連多用警告】同一文内または直前30字以内で指示語「${match.term}」が近接重複しています。指し示す対象を具体名詞（人物名・事物名）に置き換えることを推奨します。`,
						demonstrative: match.term,
						penaltyScore: Math.round(penaltyScore),
						paragraphIndex: match.paragraphIndex,
						sentenceIndex: match.sentenceIndex,
						countInSegment: termMatches.length,
						triggerReason,
						suggestions: [`「${match.term}」を具体的名詞・固有名称に言い換える`, "指示対象（主語・目的語）を明示して文章を分かりやすくする"]
					});
				}
			}
			if (isShortDenseParagraph) for (const match of pMatches) {
				let from = match.start;
				let to = match.end;
				if (options?.displayMap) {
					from = options.displayMap.toDisplayOffset(from);
					to = options.displayMap.toDisplayOffset(to);
				}
				const key = `${from}-${to}`;
				if (!diagnosticsMap.has(key)) {
					const { line, col } = this.offsetToLineCol(text, match.start);
					diagnosticsMap.set(key, {
						from,
						to,
						line,
						col,
						severity: "warning",
						message: `【指示語連多用警告】短段落内で指示語「${match.term}」が高密度に使用されています（出現数: ${count}回, 密度: ${(densityScore * 100).toFixed(1)}%）。`,
						demonstrative: match.term,
						penaltyScore: this.paragraphPenaltyBase,
						paragraphIndex: match.paragraphIndex,
						sentenceIndex: match.sentenceIndex,
						countInSegment: count,
						triggerReason: "paragraph_overuse",
						suggestions: [`「${match.term}」を具体的名詞・固有名称に言い換える`]
					});
				}
			}
		}
		if (this.consecutiveSentenceCountThreshold < 3 && sentenceBoundaries.length > 0) for (let i = 0; i <= sentenceBoundaries.length - 1; i++) {
			const windowStartIdx = Math.max(0, i - (this.sentenceWindowSize - 1));
			const windowSentences = sentenceBoundaries.slice(windowStartIdx, i + 1);
			const windowSentenceIndices = new Set(windowSentences.map((s) => s.index));
			const windowMatches = matches.filter((m) => windowSentenceIndices.has(m.sentenceIndex));
			if (windowMatches.length >= this.consecutiveSentenceCountThreshold) for (const match of windowMatches) {
				let from = match.start;
				let to = match.end;
				if (options?.displayMap) {
					from = options.displayMap.toDisplayOffset(from);
					to = options.displayMap.toDisplayOffset(to);
				}
				const key = `${from}-${to}`;
				if (!diagnosticsMap.has(key)) {
					const { line, col } = this.offsetToLineCol(text, match.start);
					diagnosticsMap.set(key, {
						from,
						to,
						line,
						col,
						severity: "warning",
						message: `【指示語近接多用】直前2文以内の近接文脈で「${match.term}」等の指示語が連続して使用されています（近接出現数: ${windowMatches.length}回）。具体名詞に言い換えて指示対象の曖昧さを解消してください。`,
						demonstrative: match.term,
						penaltyScore: this.proximityPenaltyBase,
						paragraphIndex: match.paragraphIndex,
						sentenceIndex: match.sentenceIndex,
						countInSegment: windowMatches.length,
						triggerReason: "sentence_proximity",
						suggestions: [`「${match.term}」を具体名詞・固有名詞に変更する`, "近接する指示語のいずれかを削除または主語を復元する"]
					});
				}
			}
		}
		return Array.from(diagnosticsMap.values()).sort((a, b) => a.from - b.from);
	}
	/**
	* Alias for detect method for linter interface consistency.
	*/
	lint(text, options) {
		return this.detect(text, options);
	}
	/**
	* Calculates total penalty score across all detected overuse issues in text.
	*/
	calculateOverusePenaltyScore(text, options) {
		return this.detect(text, options).reduce((sum, diag) => sum + diag.penaltyScore, 0);
	}
};
//#endregion
//#region src/core/editor/PassiveVoiceDetector.ts
var GODAN_SA_STEMS = /* @__PURE__ */ new Set([
	"殺",
	"壊",
	"話",
	"押",
	"残",
	"出",
	"起",
	"流",
	"逃",
	"探",
	"指",
	"生み出"
]);
var GODAN_RA_STEMS = /* @__PURE__ */ new Set([
	"作",
	"取",
	"叱",
	"送",
	"切",
	"売",
	"語",
	"守",
	"折",
	"知"
]);
var INTRANSITIVE_NON_PASSIVE_STEMS = /* @__PURE__ */ new Set([
	"はなれ",
	"離れ",
	"つかれ",
	"疲れ",
	"たおれ",
	"倒れ",
	"ぬれ",
	"濡れ",
	"あらわれ",
	"現れ",
	"こわれ",
	"壊れ",
	"みだれ",
	"乱れ",
	"おとずれ",
	"訪れ",
	"なれ",
	"慣れ",
	"うもれ",
	"埋もれ",
	"あふれ",
	"溢れ",
	"こぼれ",
	"零れ",
	"まぎれ",
	"紛れ",
	"ちぎれ",
	"千切れ",
	"きれ",
	"切れ",
	"はれ",
	"晴れ",
	"つれ",
	"連れ",
	"わすれ",
	"忘れ",
	"おくれ",
	"遅れ",
	"もれ",
	"漏れ",
	"ゆれ",
	"揺れ",
	"おそれ",
	"恐れ",
	"垂れ",
	"たれ",
	"焦がれ",
	"戯れ"
]);
var PassiveVoiceDetector = class {
	threshold;
	consecutiveThreshold;
	constructor(options) {
		this.threshold = options?.threshold ?? 2;
		this.consecutiveThreshold = options?.consecutiveThreshold ?? 2;
	}
	setThreshold(threshold) {
		this.threshold = threshold;
	}
	getThreshold() {
		return this.threshold;
	}
	setConsecutiveThreshold(consecutiveThreshold) {
		this.consecutiveThreshold = consecutiveThreshold;
	}
	getConsecutiveThreshold() {
		return this.consecutiveThreshold;
	}
	/**
	* Rule-based active voice converter. Transforms Japanese passive / causative-passive phrases into active voice.
	*/
	convertPassiveToActive(phrase) {
		if (!phrase) return phrase;
		if (phrase.endsWith("らさせられた")) return phrase.slice(0, -5) + "させた";
		if (phrase.endsWith("らさせられる")) return phrase.slice(0, -5) + "させる";
		if (phrase.endsWith("させられた")) return phrase.slice(0, -5) + "させた";
		if (phrase.endsWith("させられる")) return phrase.slice(0, -5) + "させる";
		if (phrase.endsWith("せられた")) {
			const stem = phrase.slice(0, -4);
			if (stem.length >= 2) return stem + "した";
			return stem + "せた";
		}
		if (phrase.endsWith("せられる")) {
			const stem = phrase.slice(0, -4);
			if (stem.length >= 2) return stem + "する";
			return stem + "せる";
		}
		if (phrase.endsWith("されていた")) return phrase.slice(0, -5) + "していた";
		if (phrase.endsWith("されている")) return phrase.slice(0, -5) + "している";
		if (phrase.endsWith("された")) {
			const stem = phrase.slice(0, -3);
			if (GODAN_SA_STEMS.has(stem) || stem.endsWith("さ")) return stem.replace(/さ$/, "") + "す";
			return stem + "した";
		}
		if (phrase.endsWith("される")) {
			const stem = phrase.slice(0, -3);
			if (GODAN_SA_STEMS.has(stem) || stem.endsWith("さ")) return stem.replace(/さ$/, "") + "す";
			return stem + "する";
		}
		if (phrase.endsWith("来られた")) return phrase.slice(0, -4) + "来た";
		if (phrase.endsWith("来られる")) return phrase.slice(0, -4) + "来る";
		if (phrase.endsWith("こられた")) return phrase.slice(0, -4) + "きた";
		if (phrase.endsWith("こられる")) return phrase.slice(0, -4) + "くる";
		if (phrase.endsWith("れている") || phrase.endsWith("られている")) {
			const isRareteiru = phrase.endsWith("られている");
			const stem = isRareteiru ? phrase.slice(0, -4) : phrase.slice(0, -3);
			if (isRareteiru) {
				const activeStem = this.convertPassiveToActive(stem + "られる");
				if (activeStem.endsWith("る")) return activeStem.slice(0, -1) + "ている";
			}
			const activeBase = this.convertPassiveToActive(stem + "る");
			if (activeBase.endsWith("う") || activeBase.endsWith("つ")) return activeBase.slice(0, -1) + "っている";
			if (activeBase.endsWith("く")) return activeBase.slice(0, -1) + "いている";
			if (activeBase.endsWith("ぐ")) return activeBase.slice(0, -1) + "いでいる";
			if (activeBase.endsWith("す")) return activeBase.slice(0, -1) + "している";
			if (activeBase.endsWith("ぬ") || activeBase.endsWith("ぶ") || activeBase.endsWith("む")) return activeBase.slice(0, -1) + "んでいる";
			if (activeBase.endsWith("る")) return activeBase.slice(0, -1) + "ている";
			return activeBase + "ている";
		}
		if (phrase.endsWith("れた") || phrase.endsWith("られた")) return this.convertPastPassiveToActive(phrase);
		if (phrase.endsWith("われる")) return phrase.slice(0, -3) + "う";
		if (phrase.endsWith("かれる")) return phrase.slice(0, -3) + "く";
		if (phrase.endsWith("がれる")) return phrase.slice(0, -3) + "ぐ";
		if (phrase.endsWith("たれる")) return phrase.slice(0, -3) + "つ";
		if (phrase.endsWith("なれる")) return phrase.slice(0, -3) + "ぬ";
		if (phrase.endsWith("ばれる")) return phrase.slice(0, -3) + "ぶ";
		if (phrase.endsWith("まれる")) return phrase.slice(0, -3) + "む";
		if (phrase.endsWith("らされた")) return phrase.slice(0, -4) + "らした";
		if (phrase.endsWith("れられる")) return phrase.slice(0, -4) + "れる";
		if (phrase.endsWith("められる")) return phrase.slice(0, -4) + "める";
		if (phrase.endsWith("けられる")) return phrase.slice(0, -4) + "ける";
		if (phrase.endsWith("げられる")) return phrase.slice(0, -4) + "げる";
		if (phrase.endsWith("せられる")) return phrase.slice(0, -4) + "せる";
		if (phrase.endsWith("てられる")) return phrase.slice(0, -4) + "てる";
		if (phrase.endsWith("ねられる")) return phrase.slice(0, -4) + "ねる";
		if (phrase.endsWith("べられる")) return phrase.slice(0, -4) + "べる";
		if (phrase.endsWith("えられる")) return phrase.slice(0, -4) + "える";
		if (phrase.endsWith("じられる")) return phrase.slice(0, -4) + "じる";
		if (phrase.endsWith("みられる")) return phrase.slice(0, -4) + "みる";
		if (phrase.endsWith("きられる")) return phrase.slice(0, -4) + "きる";
		if (phrase.endsWith("ちられる")) return phrase.slice(0, -4) + "ちる";
		if (phrase.endsWith("られる")) {
			const stem = phrase.slice(0, -3);
			if (GODAN_RA_STEMS.has(stem)) return stem + "る";
			if (stem.endsWith("ら") || stem.endsWith("か") || stem.endsWith("さ") || stem.endsWith("た") || stem.endsWith("ま") || stem.endsWith("ば") || stem.endsWith("が")) {
				if (stem.endsWith("ら")) return stem.slice(0, -1) + "る";
				if (stem.endsWith("か")) return stem.slice(0, -1) + "く";
				if (stem.endsWith("さ")) return stem.slice(0, -1) + "す";
				if (stem.endsWith("た")) return stem.slice(0, -1) + "つ";
				if (stem.endsWith("ま")) return stem.slice(0, -1) + "む";
				if (stem.endsWith("ば")) return stem.slice(0, -1) + "ぶ";
				if (stem.endsWith("が")) return stem.slice(0, -1) + "ぐ";
			}
			return stem + "る";
		}
		if (phrase.endsWith("れる")) return phrase.slice(0, -2) + "る";
		return phrase;
	}
	convertPastPassiveToActive(phrase) {
		if (phrase.endsWith("わされた")) return phrase.slice(0, -4) + "わした";
		if (phrase.endsWith("われた")) return phrase.slice(0, -3) + "った";
		if (phrase.endsWith("かれた")) return phrase.slice(0, -3) + "いた";
		if (phrase.endsWith("がれた")) return phrase.slice(0, -3) + "いだ";
		if (phrase.endsWith("たれた")) return phrase.slice(0, -3) + "った";
		if (phrase.endsWith("なれた")) return phrase.slice(0, -3) + "んだ";
		if (phrase.endsWith("ばれた")) return phrase.slice(0, -3) + "んだ";
		if (phrase.endsWith("まれた")) return phrase.slice(0, -3) + "んだ";
		if (phrase.endsWith("れられた")) return phrase.slice(0, -4) + "れた";
		if (phrase.endsWith("められた")) return phrase.slice(0, -4) + "めた";
		if (phrase.endsWith("けられた")) return phrase.slice(0, -4) + "けた";
		if (phrase.endsWith("げられた")) return phrase.slice(0, -4) + "げた";
		if (phrase.endsWith("せられた")) return phrase.slice(0, -4) + "せた";
		if (phrase.endsWith("てられた")) return phrase.slice(0, -4) + "てた";
		if (phrase.endsWith("ねられた")) return phrase.slice(0, -4) + "ねた";
		if (phrase.endsWith("べられた")) return phrase.slice(0, -4) + "べた";
		if (phrase.endsWith("えられた")) return phrase.slice(0, -4) + "えた";
		if (phrase.endsWith("じられた")) return phrase.slice(0, -4) + "じた";
		if (phrase.endsWith("みられた")) return phrase.slice(0, -4) + "みた";
		if (phrase.endsWith("きられた")) return phrase.slice(0, -4) + "きた";
		if (phrase.endsWith("ちられた")) return phrase.slice(0, -4) + "ちた";
		if (phrase.endsWith("られた")) {
			const stem = phrase.slice(0, -3);
			if (GODAN_RA_STEMS.has(stem)) return stem + "った";
			return stem + "た";
		}
		if (phrase.endsWith("れた")) {
			const stemReta = phrase.slice(0, -2);
			if (stemReta.endsWith("わ") || stemReta.endsWith("か") || stemReta.endsWith("が") || stemReta.endsWith("さ") || stemReta.endsWith("た") || stemReta.endsWith("な") || stemReta.endsWith("ば") || stemReta.endsWith("ま") || stemReta.endsWith("ら")) {
				if (stemReta.endsWith("わ") || stemReta.endsWith("た") || stemReta.endsWith("ら")) return stemReta.slice(0, -1) + "った";
				if (stemReta.endsWith("か")) return stemReta.slice(0, -1) + "いた";
				if (stemReta.endsWith("が")) return stemReta.slice(0, -1) + "いだ";
				if (stemReta.endsWith("さ")) return stemReta.slice(0, -1) + "した";
				if (stemReta.endsWith("な") || stemReta.endsWith("ば") || stemReta.endsWith("ま")) return stemReta.slice(0, -1) + "んだ";
			}
			return phrase.slice(0, -2) + "た";
		}
		return phrase;
	}
	/**
	* Calculates overall passive score and statistics for text.
	*/
	calculatePassiveScore(text) {
		if (!text || !text.trim()) return {
			totalCount: 0,
			causativePassiveCount: 0,
			consecutiveCount: 0,
			score: 0
		};
		const matches = this.detectMatches(text);
		const totalCount = matches.length;
		const causativePassiveCount = matches.filter((m) => m.type === "causative_passive").length;
		let consecutiveCount = 0;
		let currentChain = 0;
		let lastSentenceIdx = -2;
		const sentenceWithMatches = Array.from(new Set(matches.map((m) => m.sentenceIndex))).sort((a, b) => a - b);
		for (const sIdx of sentenceWithMatches) {
			if (sIdx === lastSentenceIdx + 1) currentChain++;
			else currentChain = 1;
			if (currentChain > consecutiveCount) consecutiveCount = currentChain;
			lastSentenceIdx = sIdx;
		}
		const score = totalCount * 10 + causativePassiveCount * 15 + consecutiveCount * 20;
		return {
			totalCount,
			causativePassiveCount,
			consecutiveCount,
			score
		};
	}
	detectMatches(text) {
		const matches = [];
		const causativeRegex = /([一-龠々ぁ-んァ-ヶa-zA-Z0-9]+?(?:させられ|せられ|らさせられ)(?:ている|ていた|た|て|ます|ました|り|る)?)/g;
		const passiveRegex = /([一-龠々ぁ-んァ-ヶa-zA-Z0-9]+?(?:され|こられ|来られ|られ|れ)(?:ている|ていた|た|て|ます|ました|り|る)?)/g;
		const paragraphs = text.split(/\r?\n/);
		let overallOffset = 0;
		let sentenceGlobalIdx = 0;
		for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
			const paragraphText = paragraphs[pIdx];
			const pStart = overallOffset;
			overallOffset += paragraphText.length + 1;
			if (!paragraphText.trim()) continue;
			if (paragraphText.trim().startsWith("「") || paragraphText.trim().startsWith("『")) continue;
			let sStartInP = 0;
			for (let i = 0; i < paragraphText.length; i++) {
				const char = paragraphText[i];
				const isEndChar = char === "。" || char === "！" || char === "？" || char === "!" || char === "?";
				const isLastChar = i === paragraphText.length - 1;
				if (isEndChar || isLastChar) {
					const sEndInP = i + 1;
					const sentenceText = paragraphText.substring(sStartInP, sEndInP);
					const sGlobalStart = pStart + sStartInP;
					const foundRanges = [];
					causativeRegex.lastIndex = 0;
					let match;
					while ((match = causativeRegex.exec(sentenceText)) !== null) {
						const textBeforeMatch = sentenceText.slice(0, match.index);
						if ((textBeforeMatch.match(/[「『]/g) || []).length > (textBeforeMatch.match(/[」』]/g) || []).length) continue;
						const phrase = match[1];
						const start = sGlobalStart + match.index;
						const end = start + phrase.length;
						foundRanges.push({
							start,
							end
						});
						matches.push({
							from: start,
							to: end,
							text: phrase,
							type: "causative_passive",
							activeSuggestion: this.convertPassiveToActive(phrase),
							paragraphIndex: pIdx,
							sentenceIndex: sentenceGlobalIdx
						});
					}
					passiveRegex.lastIndex = 0;
					while ((match = passiveRegex.exec(sentenceText)) !== null) {
						const textBeforeMatch = sentenceText.slice(0, match.index);
						if ((textBeforeMatch.match(/[「『]/g) || []).length > (textBeforeMatch.match(/[」』]/g) || []).length) continue;
						const phrase = match[1];
						let isNonPassive = false;
						for (const stem of INTRANSITIVE_NON_PASSIVE_STEMS) if (phrase.includes(stem)) {
							isNonPassive = true;
							break;
						}
						if (isNonPassive) continue;
						const start = sGlobalStart + match.index;
						const end = start + phrase.length;
						if (!foundRanges.some((r) => Math.max(start, r.start) < Math.min(end, r.end))) {
							foundRanges.push({
								start,
								end
							});
							matches.push({
								from: start,
								to: end,
								text: phrase,
								type: "passive",
								activeSuggestion: this.convertPassiveToActive(phrase),
								paragraphIndex: pIdx,
								sentenceIndex: sentenceGlobalIdx
							});
						}
					}
					sentenceGlobalIdx++;
					sStartInP = sEndInP;
				}
			}
		}
		return matches.sort((a, b) => a.from - b.from);
	}
	/**
	* Main linting / detection method. Scans text for excessive passive voice and consecutive passive sentences.
	*/
	detect(text, options) {
		if (options?.isComposing || !text) return [];
		const effectiveThreshold = options?.threshold ?? this.threshold;
		const effectiveConsecutiveThreshold = options?.consecutiveThreshold ?? this.consecutiveThreshold;
		const allMatches = this.detectMatches(text);
		if (allMatches.length === 0) return [];
		const diagnostics = [];
		const paragraphs = text.split(/\r?\n/);
		const pMap = /* @__PURE__ */ new Map();
		for (const match of allMatches) {
			if (!pMap.has(match.paragraphIndex)) pMap.set(match.paragraphIndex, []);
			pMap.get(match.paragraphIndex).push(match);
		}
		let pOffset = 0;
		for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
			const pText = paragraphs[pIdx];
			const pStart = pOffset;
			const pEnd = pOffset + pText.length;
			pOffset = pEnd + 1;
			const pMatches = pMap.get(pIdx) || [];
			if (pMatches.length === 0) continue;
			const causativeCount = pMatches.filter((m) => m.type === "causative_passive").length;
			const passiveCount = pMatches.length;
			let maxConsecutive = 0;
			let curConsecutive = 0;
			let prevSentenceIdx = -2;
			const sIndices = Array.from(new Set(pMatches.map((m) => m.sentenceIndex))).sort((a, b) => a - b);
			for (const sIdx of sIndices) {
				if (sIdx === prevSentenceIdx + 1) curConsecutive++;
				else curConsecutive = 1;
				if (curConsecutive > maxConsecutive) maxConsecutive = curConsecutive;
				prevSentenceIdx = sIdx;
			}
			const score = passiveCount * 10 + causativeCount * 15 + maxConsecutive * 20;
			const isParagraphOveruse = passiveCount >= effectiveThreshold;
			const isConsecutiveViolation = maxConsecutive >= effectiveConsecutiveThreshold;
			if (isParagraphOveruse || isConsecutiveViolation || causativeCount > 0) {
				let from = pStart;
				let to = pEnd;
				if (options?.displayMap) {
					from = options.displayMap.toDisplayOffset(from);
					to = options.displayMap.toDisplayOffset(to);
				}
				let triggerReason = "paragraph_threshold";
				let msg = `【受動態過多・主体曖昧化】第${pIdx + 1}段落内に受動態（〜れる／〜られる）が${passiveCount}件検出されました。動作の主体（主語）が曖昧になっています。能動態への書き換えを推奨します。`;
				if (isConsecutiveViolation) {
					triggerReason = "consecutive_sentences";
					msg = `【受動態連続検出】第${pIdx + 1}段落で受動態表現が${maxConsecutive}文連続して使用されています。文脈の主体性を明確にするため能動態表現へのリライトを検討してください。`;
				} else if (causativeCount > 0 && !isParagraphOveruse) {
					triggerReason = "causative_passive";
					msg = `【使役受動態検出】第${pIdx + 1}段落内で使役受動態（「〜させられる」等）が検出されました。能動態表現（「〜させた」等）に改めると文章がより明瞭になります。`;
				}
				const remappedMatches = pMatches.map((m) => {
					let mFrom = m.from;
					let mTo = m.to;
					if (options?.displayMap) {
						mFrom = options.displayMap.toDisplayOffset(mFrom);
						mTo = options.displayMap.toDisplayOffset(mTo);
					}
					return {
						...m,
						from: mFrom,
						to: mTo
					};
				});
				const suggestedRewrites = remappedMatches.map((m) => `「${m.text}」 → 能動態「[動作主]が${m.activeSuggestion}」`);
				const severity = passiveCount >= 3 || maxConsecutive >= 3 || causativeCount > 0 ? "warning" : "info";
				diagnostics.push({
					from,
					to,
					severity,
					message: msg,
					triggerReason,
					paragraphIndex: pIdx,
					passiveCount,
					consecutiveSentenceCount: maxConsecutive,
					score,
					matches: remappedMatches,
					suggestedRewrites
				});
			}
		}
		return diagnostics;
	}
};
//#endregion
//#region src/core/editor/SensoryLexiconScorer.ts
/**
* Built-in default dictionary for five senses in Japanese literature.
*/
var DEFAULT_SENSORY_LEXICON = {
	visual: [
		"眩しい",
		"まぶしい",
		"明るい",
		"暗い",
		"光",
		"影",
		"色彩",
		"赤",
		"青",
		"黄",
		"緑",
		"黒",
		"白",
		"透明",
		"輝く",
		"煌めく",
		"閃く",
		"霞む",
		"四角い",
		"丸い",
		"巨大",
		"微小",
		"シルエット",
		"視界",
		"瞳",
		"瞳孔",
		"輝き",
		"くすんだ",
		"鮮やか",
		"見つめる",
		"美しく",
		"景色",
		"形状",
		"姿",
		"輪郭",
		"漆黒",
		"朱色",
		"紺碧",
		"黄金",
		"深紅",
		"銀色",
		"薄闇",
		"木漏れ日",
		"残像",
		"残光"
	],
	auditory: [
		"音",
		"声",
		"叫び",
		"ささやき",
		"囁き",
		"響く",
		"静寂",
		"静か",
		"喧騒",
		"ノイズ",
		"ドカン",
		"ガチャン",
		"バタン",
		"ザーザー",
		"トントン",
		"パチパチ",
		"コロコロ",
		"チャリン",
		"カチャ",
		"悲鳴",
		"歌声",
		"足音",
		"うなり声",
		"物音",
		"耳鳴り",
		"轟音",
		"静けさ",
		"つぶやく",
		"怒号",
		"ざわめき",
		"せせらぎ",
		"高鳴り",
		"余韻",
		"雨音",
		"地鳴り"
	],
	olfactory: [
		"匂い",
		"匂う",
		"香り",
		"香る",
		"臭い",
		"悪臭",
		"芳しい",
		"香水",
		"芳香",
		"焦げ臭い",
		"生臭い",
		"汗くさい",
		"カビ臭い",
		"無臭",
		"香気",
		"におい",
		"異臭",
		"匂い立つ",
		"馨しい",
		"くさい",
		"甘い香り",
		"潮の香り",
		"香木",
		"アロマ",
		"獣臭",
		"血の匂い"
	],
	tactile: [
		"冷たい",
		"暖かい",
		"温かい",
		"熱い",
		"痛い",
		"痛み",
		"滑らか",
		"なめらか",
		"ザラザラ",
		"ざらざら",
		"ツルツル",
		"つるつる",
		"硬い",
		"柔らかい",
		"やわらかい",
		"しびれる",
		"痺れる",
		"痒い",
		"湿った",
		"乾いた",
		"肌触り",
		"手触り",
		"感触",
		"ひんやり",
		"ぽかぽか",
		"チクチク",
		"ヒリヒリ",
		"激痛",
		"生温かい",
		"ごつごつ",
		"ふんわり",
		"凍える",
		"湿り気"
	],
	gustatory: [
		"甘い",
		"甘み",
		"苦い",
		"苦味",
		"辛い",
		"辛味",
		"酸っぱい",
		"酸味",
		"しょっぱい",
		"塩からい",
		"塩味",
		"旨味",
		"うま味",
		"美味しい",
		"美味",
		"マズい",
		"風味",
		"後味",
		"味わい",
		"味",
		"舌触り",
		"甘酸っぱい",
		"エグみ",
		"渋い",
		"渋み",
		"コク",
		"極旨",
		"珍味"
	]
};
var SensoryLexiconScorer = class {
	lexicon;
	visualDominanceThreshold;
	minSensoryCountForBiasThreshold;
	scoringMode;
	constructor(options) {
		this.lexicon = {
			visual: Array.from(new Set(DEFAULT_SENSORY_LEXICON.visual)),
			auditory: Array.from(new Set(DEFAULT_SENSORY_LEXICON.auditory)),
			olfactory: Array.from(new Set(DEFAULT_SENSORY_LEXICON.olfactory)),
			tactile: Array.from(new Set(DEFAULT_SENSORY_LEXICON.tactile)),
			gustatory: Array.from(new Set(DEFAULT_SENSORY_LEXICON.gustatory))
		};
		if (options?.customLexicon) this.mergeCustomLexicon(options.customLexicon);
		this.visualDominanceThreshold = options?.visualDominanceThreshold ?? .7;
		this.minSensoryCountForBiasThreshold = options?.minSensoryCountForBiasThreshold ?? 2;
		this.scoringMode = options?.scoringMode ?? "relative";
	}
	/**
	* Merges custom words into the current lexicon dictionary without duplicates.
	*/
	mergeCustomLexicon(customLexicon) {
		for (const cat of [
			"visual",
			"auditory",
			"olfactory",
			"tactile",
			"gustatory"
		]) if (customLexicon[cat] && Array.isArray(customLexicon[cat])) {
			for (const word of customLexicon[cat]) if (word && !this.lexicon[cat].includes(word)) this.lexicon[cat].push(word);
		}
	}
	/**
	* Adds a custom word to a specific sensory category dictionary.
	*/
	addLexiconWord(category, term) {
		if (term && !this.lexicon[category].includes(term)) this.lexicon[category].push(term);
	}
	/**
	* Replaces the dictionary for a specific sensory category.
	*/
	setLexicon(category, terms) {
		this.lexicon[category] = [...terms];
	}
	/**
	* Returns a deep copy of the current sensory dictionary lexicon.
	*/
	getLexicon() {
		return {
			visual: [...this.lexicon.visual],
			auditory: [...this.lexicon.auditory],
			olfactory: [...this.lexicon.olfactory],
			tactile: [...this.lexicon.tactile],
			gustatory: [...this.lexicon.gustatory]
		};
	}
	/**
	* Analyzes manuscript text for sensory expressions, distribution ratios,
	* radar chart scores, and visual dominance bias.
	*/
	analyze(text, options) {
		if (options?.isComposing || !text || text.length === 0) return {
			totalSensoryWords: 0,
			counts: {
				visual: 0,
				auditory: 0,
				olfactory: 0,
				tactile: 0,
				gustatory: 0
			},
			radarScores: {
				visual: 0,
				auditory: 0,
				olfactory: 0,
				tactile: 0,
				gustatory: 0
			},
			visualBias: {
				isVisualDominant: false,
				visualRatio: 0,
				nonVisualRatio: 0,
				severity: "none",
				message: "テキストに五感描写が含まれていません。",
				advice: "視覚だけでなく、音・匂い・手触り・味などの五感描写を取り入れることで、読者の没入感を高めることができます。",
				suggestions: []
			},
			matches: []
		};
		const effectiveScoringMode = options?.scoringMode ?? this.scoringMode;
		const effectiveVisualDominanceThreshold = options?.visualDominanceThreshold ?? this.visualDominanceThreshold;
		const effectiveMinSensoryCount = options?.minSensoryCountForBiasThreshold ?? this.minSensoryCountForBiasThreshold;
		let activeLexicon = this.lexicon;
		if (options?.customLexicon) activeLexicon = {
			visual: [...this.lexicon.visual, ...options.customLexicon.visual ?? []],
			auditory: [...this.lexicon.auditory, ...options.customLexicon.auditory ?? []],
			olfactory: [...this.lexicon.olfactory, ...options.customLexicon.olfactory ?? []],
			tactile: [...this.lexicon.tactile, ...options.customLexicon.tactile ?? []],
			gustatory: [...this.lexicon.gustatory, ...options.customLexicon.gustatory ?? []]
		};
		const matches = [];
		const counts = {
			visual: 0,
			auditory: 0,
			olfactory: 0,
			tactile: 0,
			gustatory: 0
		};
		for (const cat of [
			"visual",
			"auditory",
			"olfactory",
			"tactile",
			"gustatory"
		]) {
			const terms = [...activeLexicon[cat]].sort((a, b) => b.length - a.length);
			for (const term of terms) {
				if (!term) continue;
				let pos = text.indexOf(term);
				while (pos !== -1) {
					matches.push({
						category: cat,
						term,
						start: pos,
						end: pos + term.length
					});
					counts[cat]++;
					pos = text.indexOf(term, pos + term.length);
				}
			}
		}
		matches.sort((a, b) => a.start - b.start);
		const totalSensoryWords = matches.length;
		return {
			totalSensoryWords,
			counts,
			radarScores: this.calculateRadarScores(counts, totalSensoryWords, effectiveScoringMode),
			visualBias: this.evaluateVisualBias(counts, totalSensoryWords, effectiveVisualDominanceThreshold, effectiveMinSensoryCount),
			matches
		};
	}
	/**
	* Calculates radar chart values (0.0 to 1.0) for each sensory modality.
	*/
	calculateRadarScores(counts, totalSensoryWords, mode = "relative") {
		if (totalSensoryWords === 0) return {
			visual: 0,
			auditory: 0,
			olfactory: 0,
			tactile: 0,
			gustatory: 0
		};
		if (mode === "relative_max") {
			const maxCount = Math.max(...Object.values(counts));
			if (maxCount === 0) return {
				visual: 0,
				auditory: 0,
				olfactory: 0,
				tactile: 0,
				gustatory: 0
			};
			return {
				visual: Number((counts.visual / maxCount).toFixed(3)),
				auditory: Number((counts.auditory / maxCount).toFixed(3)),
				olfactory: Number((counts.olfactory / maxCount).toFixed(3)),
				tactile: Number((counts.tactile / maxCount).toFixed(3)),
				gustatory: Number((counts.gustatory / maxCount).toFixed(3))
			};
		}
		return {
			visual: Number((counts.visual / totalSensoryWords).toFixed(3)),
			auditory: Number((counts.auditory / totalSensoryWords).toFixed(3)),
			olfactory: Number((counts.olfactory / totalSensoryWords).toFixed(3)),
			tactile: Number((counts.tactile / totalSensoryWords).toFixed(3)),
			gustatory: Number((counts.gustatory / totalSensoryWords).toFixed(3))
		};
	}
	/**
	* Evaluates if visual description is disproportionately dominant and generates
	* tailored immersion advice messages.
	*/
	evaluateVisualBias(counts, totalSensoryWords, threshold = .7, minCount = 2) {
		if (totalSensoryWords < minCount) return {
			isVisualDominant: false,
			visualRatio: totalSensoryWords > 0 ? Number((counts.visual / totalSensoryWords).toFixed(3)) : 0,
			nonVisualRatio: totalSensoryWords > 0 ? Number(((totalSensoryWords - counts.visual) / totalSensoryWords).toFixed(3)) : 0,
			severity: "none",
			message: "五感描写のデータ量が少ないため、全体のバランスは良好または判定保留です。",
			advice: "視覚以外の感覚描写（環境音・匂い・手触り等）を追加することで、より立体的な情景が浮かび上がります。",
			suggestions: []
		};
		const visualRatio = Number((counts.visual / totalSensoryWords).toFixed(3));
		const nonVisualRatio = Number(((totalSensoryWords - counts.visual) / totalSensoryWords).toFixed(3));
		if (!(visualRatio >= threshold || counts.visual > 0 && totalSensoryWords === counts.visual)) return {
			isVisualDominant: false,
			visualRatio,
			nonVisualRatio,
			severity: "none",
			message: "場面の五感描写バランスは多様性に富んでいます。",
			advice: "視覚・聴覚・触覚などのバランスが取れており、臨場感の高いシーンが形成されています。",
			suggestions: []
		};
		const missingSenses = [];
		const suggestions = [];
		if (counts.auditory === 0) {
			missingSenses.push("聴覚（効果音・声・環境音）");
			suggestions.push("環境音や静けさ、足音・息遣いなどの「音の描写」を追加する");
		}
		if (counts.olfactory === 0) {
			missingSenses.push("嗅覚（空気の匂い・香り・異臭）");
			suggestions.push("空気の匂いや焦げ臭さ、潮風・香水などの「匂いの描写」を追加する");
		}
		if (counts.tactile === 0) {
			missingSenses.push("触覚（温度・肌触り・痛み・感触）");
			suggestions.push("冷気や熱さ、肌触り、痺れや風の感触などの「身体感覚・触覚」を追加する");
		}
		if (counts.gustatory === 0) {
			missingSenses.push("味覚（甘苦・後味・舌触り）");
			suggestions.push("食事や喉の渇き、口内の味覚描写を取り入れる");
		}
		const missingText = missingSenses.length > 0 ? missingSenses.join("、") : "他の非視覚要素";
		return {
			isVisualDominant: true,
			visualRatio,
			nonVisualRatio,
			severity: visualRatio >= .85 ? "warning" : "info",
			message: `【視覚偏重検知】場面内の五感描写の${(visualRatio * 100).toFixed(0)}%が視覚情報に偏っています。`,
			advice: `描写がカメラ映像のような視覚情報に依存しています。特に「${missingText}」を作品に組み込むことで、読者がその場にいるかのような臨場感・リアリティを高められます。`,
			suggestions
		};
	}
};
//#endregion
//#region src/core/editor/SyntacticParticleAuditor.ts
var FORMAL_NOUN_REGEX = new RegExp(`^の(?:${[
	"ため",
	"為",
	"際",
	"さい",
	"とき",
	"時",
	"場合",
	"ばあい",
	"よう",
	"様",
	"はず",
	"筈",
	"わけ",
	"訳",
	"上",
	"うえ",
	"中",
	"なか",
	"前",
	"まえ",
	"後",
	"あと",
	"のち",
	"先",
	"さき",
	"下",
	"もと",
	"した",
	"外",
	"そと",
	"奥",
	"おく",
	"横",
	"よこ",
	"隣",
	"となり",
	"脇",
	"わき",
	"側",
	"そば",
	"がわ",
	"間",
	"あいだ",
	"限り",
	"かぎり",
	"度",
	"たび",
	"こと",
	"事",
	"もの",
	"物",
	"者",
	"通り",
	"とおり",
	"まま",
	"代わり",
	"かわり",
	"ほか",
	"他",
	"内",
	"うち",
	"末",
	"すえ",
	"ところ",
	"所",
	"せい",
	"所為",
	"おかげ",
	"御蔭"
].join("|")})(?:[、。！？\\s]|(?:[がはをもとにでへからより]|$))`);
var COMPOUND_PARTICLE_REGEX = /^の(?:み|で|に|は|が|を|も|だ|か|よ|ね|さ|ぞ|な|なら|らしい|です)/;
var PRONOUN_ADNOMINAL_WORDS = /* @__PURE__ */ new Set([
	"この",
	"その",
	"あの",
	"どの",
	"ほんの",
	"もの",
	"きのう",
	"かの"
]);
var SyntacticParticleAuditor = class {
	chainThreshold;
	constructor(options) {
		this.chainThreshold = options?.chainThreshold ?? 3;
	}
	/**
	* Determines if "の" at index in text is a valid adnominal modifier particle
	* (連体修飾の「の」), strictly excluding formal nouns, compounds, and subject-case "の".
	*/
	isValidModifierOccurrence(sentenceText, index) {
		const rest = sentenceText.slice(index);
		if (COMPOUND_PARTICLE_REGEX.test(rest)) return false;
		if (FORMAL_NOUN_REGEX.test(rest)) return false;
		const prevTwo = sentenceText.slice(Math.max(0, index - 2), index + 1);
		if (PRONOUN_ADNOMINAL_WORDS.has(prevTwo)) return false;
		const prevOne = sentenceText.slice(Math.max(0, index - 1), index + 1);
		if (PRONOUN_ADNOMINAL_WORDS.has(prevOne)) return false;
		if (this.isSubjectCaseInRelativeClause(sentenceText, index)) return false;
		return true;
	}
	/**
	* Detects whether "の" is used as subject marker in a relative clause (主格の「の」).
	*/
	isSubjectCaseInRelativeClause(sentenceText, index) {
		const after = sentenceText.slice(index + 1);
		const match = /^([^\s、。！？]{1,8}?)(?:[るいたないぬ])(?=[\u4E00-\u9FFF\u3040-\u309F])/u.exec(after);
		if (match) {
			const verbStem = match[0];
			if (/(?:言っ|いっ|思っ|知っ|降っ|降る|去っ|去る|咲い|咲く|泣い|泣く|輝い|輝く|散っ|散る|澄ん|澄む|眠っ|眠る|生き|生きる|死ん|死ぬ|晴れ|晴れる|凍っ|凍る|見つめ|見え|聞こえ)/.test(verbStem)) return true;
		}
		return false;
	}
	/**
	* Checks if the span between two occurrences of 'の' contains a case marker or boundary
	* that breaks a single noun phrase chain.
	*/
	hasCaseParticleBreak(spanBetween) {
		const cleanSpan = spanBetween.replace(/《[^》]*》/g, "").replace(/[｜|]/g, "");
		if (/[\s、。！？!?――──……\.\,\(\)「」『』（）\<\>《》【】:;：；]/.test(cleanSpan)) return true;
		if (/(?:[\u4E00-\u9FFF\u30A0-\u30FF\u3040-\u309F]+?)(?:が|を|は|に|で|へ|と|から|より|も)(?=[\u4E00-\u9FFF\u30A0-\u30FF])/u.test(cleanSpan)) return true;
		return false;
	}
	/**
	* Audits text for unnatural particle "の" chains.
	* Splits clauses by punctuation (、), dashes (――), and brackets, and evaluates consecutive modifier chain depth.
	* Intervening case markers (は, が, を, に, で, へ, と, から...) break the modifier chain.
	*/
	auditParticleChains(sentenceText, sentenceOffset = 0) {
		const chains = [];
		const clauseRegex = /[^、。！？!?――──「」『』（）…：；\n]+(?:[、。！？!?――──「」『』（）…：；\n]|$)/g;
		let clauseMatch;
		while ((clauseMatch = clauseRegex.exec(sentenceText)) !== null) {
			const clauseText = clauseMatch[0];
			const clauseStart = sentenceOffset + clauseMatch.index;
			const occurrences = [];
			let pIdx = clauseText.indexOf("の");
			while (pIdx !== -1) {
				if (this.isValidModifierOccurrence(clauseText, pIdx)) occurrences.push(pIdx);
				pIdx = clauseText.indexOf("の", pIdx + 1);
			}
			if (occurrences.length === 0) continue;
			let currentChain = [occurrences[0]];
			for (let i = 1; i < occurrences.length; i++) {
				const prevIdx = occurrences[i - 1];
				const nextIdx = occurrences[i];
				const spanBetween = clauseText.slice(prevIdx + 1, nextIdx);
				if (this.hasCaseParticleBreak(spanBetween)) {
					if (currentChain.length >= this.chainThreshold) this.pushChain(chains, clauseText, clauseStart, currentChain);
					currentChain = [nextIdx];
				} else currentChain.push(nextIdx);
			}
			if (currentChain.length >= this.chainThreshold) this.pushChain(chains, clauseText, clauseStart, currentChain);
		}
		return chains;
	}
	pushChain(chains, clauseText, clauseStart, chainIndices) {
		const firstIdx = chainIndices[0];
		const lastIdx = chainIndices[chainIndices.length - 1];
		chains.push({
			particle: "の",
			count: chainIndices.length,
			from: clauseStart + firstIdx,
			to: clauseStart + lastIdx + 1,
			chainText: clauseText.slice(firstIdx, lastIdx + 1),
			reason: `同一名詞句内において連体修飾の「の」が${chainIndices.length}回連続連鎖（深度${chainIndices.length}）しています。名詞句の構造を整理してください。`
		});
	}
};
//#endregion
//#region src/core/editor/ParticleRepetitionLinter.ts
var DEFAULT_TARGET_PARTICLES = [
	"の",
	"に",
	"で",
	"を",
	"が",
	"と",
	"へ",
	"から",
	"より",
	"して"
];
var ParticleRepetitionLinterEngine = class {
	targetParticles;
	maxThreshold;
	particleThresholds;
	syntacticAuditor;
	constructor(particles = DEFAULT_TARGET_PARTICLES, maxThreshold = 3, particleThresholds = {}) {
		this.targetParticles = new Set(particles);
		this.maxThreshold = maxThreshold;
		this.particleThresholds = { ...particleThresholds };
		this.syntacticAuditor = new SyntacticParticleAuditor({ chainThreshold: particleThresholds["の"] ?? maxThreshold });
	}
	/**
	* Sets target particles to monitor.
	*/
	setTargetParticles(particles) {
		this.targetParticles = new Set(particles);
	}
	/**
	* Sets custom threshold for a specific particle (e.g. 'の' => 3).
	*/
	setParticleThreshold(particle, threshold) {
		this.particleThresholds[particle] = threshold;
		if (particle === "の") this.syntacticAuditor = new SyntacticParticleAuditor({ chainThreshold: threshold });
	}
	/**
	* Validates if the matched particle occurrence is an actual case/binding particle
	* and not part of a compound word, formal noun, or demonstrative.
	*/
	isValidParticleOccurrence(sentenceText, index, particle) {
		const prevChar = index > 0 ? sentenceText[index - 1] : "";
		const nextChar = index + particle.length < sentenceText.length ? sentenceText[index + particle.length] : "";
		if (particle === "の") {
			const rest = sentenceText.slice(index);
			if (/^の(?:み|で|に|は|が|を|も|だ|か|よ|ね)/.test(rest)) return false;
			if (/^の(?:ため|際|さい|とき|場合|ばあい|よう|はず|わけ|上|うえ|中|なか|前|まえ|後|あと|先|さき|下|もと|限り|かぎり|度|たび)/.test(rest)) return false;
			const prevWord = sentenceText.slice(Math.max(0, index - 2), index + 1);
			if ([
				"この",
				"その",
				"あの",
				"どの",
				"もの"
			].includes(prevWord)) return false;
		} else if (particle === "が") {
			if (sentenceText.slice(Math.max(0, index - 2), index + 1) === "および") return false;
			const prevWord = sentenceText.slice(Math.max(0, index - 1), index + 1);
			if (["だが", "すが"].includes(prevWord)) return false;
		} else if (particle === "に") {
			const beforeSpan = sentenceText.slice(Math.max(0, index - 5), index + particle.length);
			if (/(?:徒ら|徒|直ち|忽ち|密か|遥か|かすか|微か|現|真|大い|ついに|遂|実|特|単|主|即座|同時|互い|様々|無駄|余計|自然|俄か|不意|一斉|滅多|皮肉|何処|どこ|誰|何|いつ|ため|為|よう|様)に$/.test(beforeSpan)) return false;
			const rest = sentenceText.slice(index);
			if (/^に(?:なった|なり|なる|なら)/.test(rest) && /(?:こと|事|よう|様)に$/.test(beforeSpan)) return false;
			if (/^に(?:よると|よれば|よって|関して|ついて|対して|とって|おいて|つれて|従い|従て|際し|かけて|関し)/.test(rest)) return false;
			if (/^に(?:もかかわらず|も拘らず|すぎない|過ぎない)/.test(rest)) return false;
		} else if (particle === "と") {
			if (index > 0 && [
				"「",
				"『",
				"“",
				"\"",
				"‘",
				"`"
			].includes(prevChar) || index + 1 < sentenceText.length && [
				"」",
				"』",
				"”",
				"\"",
				"’",
				"`"
			].includes(nextChar)) return false;
			const rest = sentenceText.slice(index);
			if (/^と(?:うとう|りわけ|にかく|もかく)/.test(rest)) return false;
			if (/^と(?:き|ころ|おり|なり|ちゅう)/.test(rest)) return false;
			const before12 = sentenceText.slice(Math.max(0, index - 10), index + particle.length);
			if (/ひょっとする?と$/.test(before12) || /(?:きっ|ふ|ふっ|そっ|じっ|やっ|もっ|ずっ|堂々|凛|忽然|パッ|スッ|ハッ|バッ|サッ|じっくり|はっきり|くっきり|ゆったり|しっかりと?|ちゃん|なんと|まったく)と$/.test(before12)) return false;
			if (/^と(?:して|ともに|いう|いった|のこと|する|した|みる|みられる|云う|云った|云われ)/.test(rest)) return false;
			if (/^と(?:は思|思|は考|考|は言|言|は聞|聞|は感|感)/.test(rest)) return false;
			if (/^とか/.test(rest)) return false;
		}
		return true;
	}
	/**
	* Scans input manuscript text for particle repetition.
	* If `isComposing` is true (Japanese IME composition active), skips scanning to prevent editor jitter.
	*/
	lint(text, options) {
		if (options?.isComposing) return [];
		const diagnostics = [];
		const sentenceRegex = /[^。！？\n]+[。！？\n]?/g;
		let sentenceMatch;
		while ((sentenceMatch = sentenceRegex.exec(text)) !== null) {
			const sentenceText = sentenceMatch[0];
			const sentenceStart = sentenceMatch.index;
			for (const particle of this.targetParticles) {
				const threshold = this.particleThresholds[particle] ?? this.maxThreshold;
				if (particle === "の") {
					const chains = this.syntacticAuditor.auditParticleChains(sentenceText, sentenceStart);
					for (const chain of chains) {
						let from = chain.from;
						let to = chain.to;
						if (options?.displayMap) {
							from = options.displayMap.toDisplayOffset(from);
							to = options.displayMap.toDisplayOffset(to);
						}
						diagnostics.push({
							from,
							to,
							severity: "warning",
							message: `【助詞連続重複】同一助詞「の」が文中に${chain.count}回連続・重複出現しています。表現を見直してください。`,
							particle: "の",
							count: chain.count
						});
					}
					continue;
				}
				const particleMatches = [];
				let pIdx = sentenceText.indexOf(particle);
				while (pIdx !== -1) {
					if (this.isValidParticleOccurrence(sentenceText, pIdx, particle)) particleMatches.push({
						index: pIdx,
						text: particle
					});
					pIdx = sentenceText.indexOf(particle, pIdx + particle.length);
				}
				if (sentenceText.length > 35) {
					const clauseRegex = /[^、――──「」『』（）…：；\n]+(?:[、――──「」『』（）…：；\n]|$)/g;
					let cMatch;
					while ((cMatch = clauseRegex.exec(sentenceText)) !== null) {
						const clauseText = cMatch[0];
						const clauseStart = cMatch.index;
						const clauseMatches = [];
						let pIdx = clauseText.indexOf(particle);
						while (pIdx !== -1) {
							if (this.isValidParticleOccurrence(clauseText, pIdx, particle)) clauseMatches.push({
								index: pIdx,
								text: particle
							});
							pIdx = clauseText.indexOf(particle, pIdx + particle.length);
						}
						if (clauseMatches.length >= threshold) {
							const triggerMatch = clauseMatches[clauseMatches.length - 1];
							let from = sentenceStart + clauseStart + triggerMatch.index;
							let to = from + triggerMatch.text.length;
							if (options?.displayMap) {
								from = options.displayMap.toDisplayOffset(from);
								to = options.displayMap.toDisplayOffset(to);
							}
							diagnostics.push({
								from,
								to,
								severity: "warning",
								message: `【助詞連続重複】同一助詞「${particle}」が節内に${clauseMatches.length}回連続・重複出現しています。表現を見直してください。`,
								particle,
								count: clauseMatches.length
							});
						}
					}
				} else if (particleMatches.length >= threshold) {
					const triggerMatch = particleMatches[particleMatches.length - 1];
					let from = sentenceStart + triggerMatch.index;
					let to = from + triggerMatch.text.length;
					if (options?.displayMap) {
						from = options.displayMap.toDisplayOffset(from);
						to = options.displayMap.toDisplayOffset(to);
					}
					diagnostics.push({
						from,
						to,
						severity: "warning",
						message: `【助詞連続重複】同一助詞「${particle}」が文中に${particleMatches.length}回連続・重複出現しています。表現を見直してください。`,
						particle,
						count: particleMatches.length
					});
				}
			}
		}
		return diagnostics.sort((a, b) => a.from - b.from);
	}
};
//#endregion
//#region src/core/editor/KanjiHirakuDictionary.ts
/**
* KanjiHirakuDictionary - Dictionary & Filtering Engine for Kanji terms recommended to be written in Hiragana ("ひらくべき語句")
*
* Linear-time multi-pattern matching using Aho-Corasick automaton with dynamic author rule toggles.
* Complies with Plotailor Literature IDE Constitution: zero standalone modals, non-blocking background linting.
*/
var DEFAULT_HIRAKU_ENTRIES = [
	{
		id: "hiraku-koto",
		kanji: "事",
		hiragana: "こと",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "形式名詞の「こと」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-toki",
		kanji: "時",
		hiragana: "とき",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "形式名詞・接尾辞的な「とき」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-tame",
		kanji: "為",
		hiragana: "ため",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "形式名詞の「ため」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-mono",
		kanji: "物",
		hiragana: "もの",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "抽象的な概念を表す形式名詞の「もの」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-tokoro",
		kanji: "所",
		hiragana: "ところ",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "場面や状況を表す形式名詞の「ところ」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-toori",
		kanji: "通り",
		hiragana: "とおり",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "「〜のとおり」等の形式名詞はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-wake",
		kanji: "訳",
		hiragana: "わけ",
		category: "形式名詞",
		ruleId: "formal-noun",
		severity: "info",
		description: "理由や状況を表す形式名詞の「わけ」はひらがな表記の選択肢もあります。"
	},
	{
		id: "hiraku-shikashi",
		kanji: "併し",
		hiragana: "しかし",
		category: "接続詞",
		ruleId: "conjunction",
		description: "接続詞の「しかし」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-tadashi",
		kanji: "但し",
		hiragana: "ただし",
		category: "接続詞",
		ruleId: "conjunction",
		description: "接続詞の「ただし」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-chinamini",
		kanji: "因みに",
		hiragana: "ちなみに",
		category: "接続詞",
		ruleId: "conjunction",
		description: "接続詞の「ちなみに」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-shikamo",
		kanji: "然も",
		hiragana: "しかも",
		category: "接続詞",
		ruleId: "conjunction",
		description: "接続詞の「しかも」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-shitagatte",
		kanji: "従って",
		hiragana: "したがって",
		category: "接続詞",
		ruleId: "conjunction",
		description: "接続詞の「したがって」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-arigatou-gozaimasu",
		kanji: "有難う御座います",
		hiragana: "ありがとうございます",
		category: "挨拶・慣用表現",
		ruleId: "greeting",
		description: "挨拶表現「ありがとうございます」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-arigatou",
		kanji: "有難う",
		hiragana: "ありがとう",
		category: "挨拶・慣用表現",
		ruleId: "greeting",
		description: "挨拶表現「ありがとう」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-yoroshiku",
		kanji: "宜しく",
		hiragana: "よろしく",
		category: "挨拶・慣用表現",
		ruleId: "greeting",
		description: "挨拶表現「よろしく」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-gozaimasu",
		kanji: "御座います",
		hiragana: "ございます",
		category: "挨拶・慣用表現",
		ruleId: "greeting",
		description: "丁寧表現「ございます」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-nonoyouni",
		kanji: "の様に",
		hiragana: "のように",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "比喩・例示の「のように」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-youni",
		kanji: "様に",
		hiragana: "ように",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "比喩・様態の「ように」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-isasaka",
		kanji: "些か",
		hiragana: "いささか",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「いささか」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-youyaku",
		kanji: "漸く",
		hiragana: "ようやく",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「ようやく」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-nao",
		kanji: "尚",
		hiragana: "なお",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「なお」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-tamatama",
		kanji: "偶々",
		hiragana: "たまたま",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「たまたま」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-sasuga",
		kanji: "流石",
		hiragana: "さすが",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「さすが」はひらがな表記が推奨されます。"
	},
	{
		id: "hiraku-nanra",
		kanji: "何等",
		hiragana: "なんら",
		category: "副詞・連体詞",
		ruleId: "adverb",
		description: "副詞の「なんら」はひらがな表記が推奨されます。"
	}
];
var KanjiHirakuDictionaryEngine = class {
	entriesMap = /* @__PURE__ */ new Map();
	disabledRuleIds = /* @__PURE__ */ new Set();
	disabledCategories = /* @__PURE__ */ new Set();
	disabledKanji = /* @__PURE__ */ new Set();
	exclusions = /* @__PURE__ */ new Set();
	automaton = null;
	isDirty = true;
	constructor(entries = DEFAULT_HIRAKU_ENTRIES, config) {
		for (const entry of entries) this.entriesMap.set(entry.id, { ...entry });
		if (config) this.setFilterConfig(config);
	}
	getEntries() {
		return Array.from(this.entriesMap.values());
	}
	setEntries(entries) {
		this.entriesMap.clear();
		for (const entry of entries) this.entriesMap.set(entry.id, { ...entry });
		this.isDirty = true;
	}
	addEntry(entry) {
		this.entriesMap.set(entry.id, { ...entry });
		this.isDirty = true;
	}
	removeEntry(idOrKanji) {
		if (this.entriesMap.has(idOrKanji)) {
			this.entriesMap.delete(idOrKanji);
			this.isDirty = true;
			return;
		}
		for (const [id, entry] of this.entriesMap.entries()) if (entry.kanji === idOrKanji) {
			this.entriesMap.delete(id);
			this.isDirty = true;
		}
	}
	setRuleEnabled(ruleId, enabled) {
		if (enabled) this.disabledRuleIds.delete(ruleId);
		else this.disabledRuleIds.add(ruleId);
		this.isDirty = true;
	}
	isRuleEnabled(ruleId) {
		return !this.disabledRuleIds.has(ruleId);
	}
	setCategoryEnabled(category, enabled) {
		if (enabled) this.disabledCategories.delete(category);
		else this.disabledCategories.add(category);
		this.isDirty = true;
	}
	isCategoryEnabled(category) {
		return !this.disabledCategories.has(category);
	}
	addExclusion(kanji) {
		this.exclusions.add(kanji);
		this.isDirty = true;
	}
	removeExclusion(kanji) {
		this.exclusions.delete(kanji);
		this.isDirty = true;
	}
	isExcluded(kanji) {
		return this.exclusions.has(kanji);
	}
	setFilterConfig(config) {
		this.disabledRuleIds = new Set(config.disabledRuleIds ?? []);
		this.disabledCategories = new Set(config.disabledCategories ?? []);
		this.disabledKanji = new Set(config.disabledKanji ?? []);
		this.exclusions = new Set(config.exclusions ?? []);
		this.isDirty = true;
	}
	getFilterConfig() {
		return {
			disabledRuleIds: Array.from(this.disabledRuleIds),
			disabledCategories: Array.from(this.disabledCategories),
			disabledKanji: Array.from(this.disabledKanji),
			exclusions: Array.from(this.exclusions)
		};
	}
	getEnabledEntries() {
		const result = [];
		for (const entry of this.entriesMap.values()) {
			if (entry.enabledByDefault === false && !this.disabledRuleIds.has(entry.ruleId)) continue;
			if (this.disabledRuleIds.has(entry.ruleId)) continue;
			if (this.disabledCategories.has(entry.category)) continue;
			if (this.disabledKanji.has(entry.kanji)) continue;
			if (this.exclusions.has(entry.kanji)) continue;
			result.push(entry);
		}
		return result;
	}
	rebuildAutomaton() {
		const enabled = this.getEnabledEntries();
		const automaton = new AhoCorasickAutomaton();
		for (const entry of enabled) automaton.addPattern(entry.kanji, entry);
		automaton.build();
		this.automaton = automaton;
		this.isDirty = false;
	}
	/**
	* Scans document for hiraku kanji terms.
	* Skips during active Japanese IME composition to prevent input disruption.
	*/
	lint(text, options) {
		if (options?.isComposing || !text) return [];
		if (this.isDirty || !this.automaton) this.rebuildAutomaton();
		const matches = this.automaton.search(text);
		const diagnostics = [];
		for (const match of matches) {
			const entry = match.payload;
			if (entry.kanji.length === 1 && /^[一-龠々]$/.test(entry.kanji)) {
				const prevChar = match.start > 0 ? text[match.start - 1] : "";
				const nextChar = match.end < text.length ? text[match.end] : "";
				if (/^[一-龠々]$/.test(prevChar) || /^[一-龠々]$/.test(nextChar)) continue;
			}
			if (entry.kanji === "時" && match.start >= 2 && text[match.start - 1] === "の") {
				const charBeforeNo = text[match.start - 2];
				if (/^[一-龠々\u30A0-\u30FF\da-zA-Z]$/.test(charBeforeNo)) continue;
				const precedingSpan = text.slice(Math.max(0, match.start - 5), match.start);
				if (/(?:むかし|おとこ|おんな|こども|あめ|かぜ|ゆき|はな|とり|やま|かわ|うみ|つき|ほし|ひ|きのう|あす|いま)の$/.test(precedingSpan)) continue;
			}
			let from = match.start;
			let to = match.end;
			if (options?.displayMap) {
				from = options.displayMap.toDisplayOffset(from);
				to = options.displayMap.toDisplayOffset(to);
			}
			const severity = entry.severity ?? "warning";
			const message = severity === "info" ? `「${entry.kanji}」はひらがな「${entry.hiragana}」の表記選択肢もあります（文体確認）。` : `「${entry.kanji}」はひらがな「${entry.hiragana}」でひらくことが推奨されます。`;
			diagnostics.push({
				id: `hiraku-diag-${from}-${to}-${entry.id}`,
				from,
				to,
				severity,
				message,
				kanji: entry.kanji,
				hiragana: entry.hiragana,
				category: entry.category,
				ruleId: entry.ruleId
			});
		}
		return diagnostics;
	}
};
//#endregion
//#region src/core/editor/EllipsisDashLinter.ts
var EllipsisDashLinterEngine = class EllipsisDashLinterEngine {
	static PATTERN = /([…‥]+)|([―—]+)/g;
	/**
	* Scans text for odd-length ellipsis or dash sequences.
	* If isComposing is true (IME active), skips linting to avoid interrupting flow.
	*/
	lint(text, options) {
		if (options?.isComposing) return [];
		const diagnostics = [];
		const pattern = new RegExp(EllipsisDashLinterEngine.PATTERN.source, "g");
		let match;
		while ((match = pattern.exec(text)) !== null) {
			const found = match[0];
			const count = found.length;
			if (count % 2 !== 0) {
				const isEllipsis = match[1] !== void 0;
				const symbolChar = found[0];
				const type = isEllipsis ? "ellipsis" : "dash";
				const replacement = found + symbolChar;
				let from = match.index;
				let to = match.index + count;
				if (options?.displayMap) {
					from = options.displayMap.toDisplayOffset(from);
					to = options.displayMap.toDisplayOffset(to);
				}
				const message = `${isEllipsis ? "三点リーダー（…）" : "ダッシュ（―）"}は2個単位（偶数対）で使用してください（現在: ${count}個）`;
				diagnostics.push({
					from,
					to,
					severity: "warning",
					message,
					type,
					count,
					found,
					replacement
				});
			}
		}
		return diagnostics;
	}
	/**
	* Applies QuickFix for a specific diagnostic on the provided text.
	*/
	applyQuickFix(text, diagnostic) {
		return text.substring(0, diagnostic.from) + diagnostic.replacement + text.substring(diagnostic.to);
	}
	/**
	* Automatically corrects all odd-length ellipsis and dash sequences in text to even pairs.
	*/
	fixAll(text) {
		return text.replace(new RegExp(EllipsisDashLinterEngine.PATTERN.source, "g"), (match) => match.length % 2 !== 0 ? match + match[0] : match);
	}
};
//#endregion
//#region src/core/editor/BracketPairChecker.ts
var OPEN_TO_CLOSE = {
	"「": "」",
	"『": "』",
	"（": "）",
	"【": "】"
};
var CLOSE_TO_OPEN = {
	"」": "「",
	"』": "『",
	"）": "（",
	"】": "【"
};
var OPEN_BRACKETS = /* @__PURE__ */ new Set([
	"「",
	"『",
	"（",
	"【"
]);
var CLOSE_BRACKETS = /* @__PURE__ */ new Set([
	"」",
	"』",
	"）",
	"】"
]);
var BracketPairChecker = class {
	/**
	* Scans document text and returns real-time bracket diagnostics.
	* If `isComposing` is true (e.g. Japanese IME input active), returns empty list to prevent UI jitter.
	*/
	check(text, options) {
		if (options?.isComposing) return [];
		const diagnostics = [];
		const stack = [];
		let currentLine = 1;
		let currentColumn = 1;
		for (let i = 0; i < text.length; i++) {
			const char = text[i];
			if (char === "\n") {
				currentLine++;
				currentColumn = 1;
				continue;
			}
			if (OPEN_BRACKETS.has(char)) {
				const openChar = char;
				stack.push({
					char: openChar,
					expectedClose: OPEN_TO_CLOSE[openChar],
					index: i,
					line: currentLine,
					column: currentColumn
				});
			} else if (CLOSE_BRACKETS.has(char)) {
				const closeChar = char;
				if (stack.length === 0) diagnostics.push({
					from: i,
					to: i + 1,
					line: currentLine,
					column: currentColumn,
					severity: "error",
					message: `${currentLine}行目 ${currentColumn}列: 閉じ括弧「${closeChar}」に対応する開き括弧がありません`,
					bracket: closeChar,
					type: "unmatched_close",
					expectedBracket: CLOSE_TO_OPEN[closeChar]
				});
				else {
					const top = stack[stack.length - 1];
					if (top.expectedClose === closeChar) stack.pop();
					else if (top.line === currentLine) {
						stack.pop();
						diagnostics.push({
							from: i,
							to: i + 1,
							line: currentLine,
							column: currentColumn,
							severity: "error",
							message: `${currentLine}行目 ${currentColumn}列: 括弧の不一致です。「${top.char}」（${top.line}行目）に対して「${closeChar}」が使われています（期待: 「${top.expectedClose}」）`,
							bracket: closeChar,
							type: "mismatched_pair",
							expectedBracket: top.expectedClose
						});
					} else {
						let matchIndex = -1;
						for (let s = stack.length - 1; s >= 0; s--) if (stack[s].expectedClose === closeChar) {
							matchIndex = s;
							break;
						}
						if (matchIndex !== -1) {
							while (stack.length > matchIndex + 1) {
								const unclosed = stack.pop();
								diagnostics.push({
									from: unclosed.index,
									to: unclosed.index + 1,
									line: unclosed.line,
									column: unclosed.column,
									severity: "error",
									message: `${unclosed.line}行目 ${unclosed.column}列: 開き括弧「${unclosed.char}」が閉じられていません（期待: 「${unclosed.expectedClose}」）`,
									bracket: unclosed.char,
									type: "unclosed_open",
									expectedBracket: unclosed.expectedClose
								});
							}
							stack.pop();
						} else diagnostics.push({
							from: i,
							to: i + 1,
							line: currentLine,
							column: currentColumn,
							severity: "error",
							message: `${currentLine}行目 ${currentColumn}列: 閉じ括弧「${closeChar}」に対応する開き括弧がありません`,
							bracket: closeChar,
							type: "unmatched_close",
							expectedBracket: CLOSE_TO_OPEN[closeChar]
						});
					}
				}
			}
			currentColumn++;
		}
		for (const top of stack) diagnostics.push({
			from: top.index,
			to: top.index + 1,
			line: top.line,
			column: top.column,
			severity: "error",
			message: `${top.line}行目 ${top.column}列: 開き括弧「${top.char}」が閉じられていません（期待: 「${top.expectedClose}」）`,
			bracket: top.char,
			type: "unclosed_open",
			expectedBracket: top.expectedClose
		});
		diagnostics.sort((a, b) => a.from - b.from);
		return diagnostics;
	}
};
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/util.js
var util;
(function(util) {
	util.assertEqual = (_) => {};
	function assertIs(_arg) {}
	util.assertIs = assertIs;
	function assertNever(_x) {
		throw new Error();
	}
	util.assertNever = assertNever;
	util.arrayToEnum = (items) => {
		const obj = {};
		for (const item of items) obj[item] = item;
		return obj;
	};
	util.getValidEnumValues = (obj) => {
		const validKeys = util.objectKeys(obj).filter((k) => typeof obj[obj[k]] !== "number");
		const filtered = {};
		for (const k of validKeys) filtered[k] = obj[k];
		return util.objectValues(filtered);
	};
	util.objectValues = (obj) => {
		return util.objectKeys(obj).map(function(e) {
			return obj[e];
		});
	};
	util.objectKeys = typeof Object.keys === "function" ? (obj) => Object.keys(obj) : (object) => {
		const keys = [];
		for (const key in object) if (Object.prototype.hasOwnProperty.call(object, key)) keys.push(key);
		return keys;
	};
	util.find = (arr, checker) => {
		for (const item of arr) if (checker(item)) return item;
	};
	util.isInteger = typeof Number.isInteger === "function" ? (val) => Number.isInteger(val) : (val) => typeof val === "number" && Number.isFinite(val) && Math.floor(val) === val;
	function joinValues(array, separator = " | ") {
		return array.map((val) => typeof val === "string" ? `'${val}'` : val).join(separator);
	}
	util.joinValues = joinValues;
	util.jsonStringifyReplacer = (_, value) => {
		if (typeof value === "bigint") return value.toString();
		return value;
	};
})(util || (util = {}));
var objectUtil;
(function(objectUtil) {
	objectUtil.mergeShapes = (first, second) => {
		return {
			...first,
			...second
		};
	};
})(objectUtil || (objectUtil = {}));
var ZodParsedType = util.arrayToEnum([
	"string",
	"nan",
	"number",
	"integer",
	"float",
	"boolean",
	"date",
	"bigint",
	"symbol",
	"function",
	"undefined",
	"null",
	"array",
	"object",
	"unknown",
	"promise",
	"void",
	"never",
	"map",
	"set"
]);
var getParsedType = (data) => {
	switch (typeof data) {
		case "undefined": return ZodParsedType.undefined;
		case "string": return ZodParsedType.string;
		case "number": return Number.isNaN(data) ? ZodParsedType.nan : ZodParsedType.number;
		case "boolean": return ZodParsedType.boolean;
		case "function": return ZodParsedType.function;
		case "bigint": return ZodParsedType.bigint;
		case "symbol": return ZodParsedType.symbol;
		case "object":
			if (Array.isArray(data)) return ZodParsedType.array;
			if (data === null) return ZodParsedType.null;
			if (data.then && typeof data.then === "function" && data.catch && typeof data.catch === "function") return ZodParsedType.promise;
			if (typeof Map !== "undefined" && data instanceof Map) return ZodParsedType.map;
			if (typeof Set !== "undefined" && data instanceof Set) return ZodParsedType.set;
			if (typeof Date !== "undefined" && data instanceof Date) return ZodParsedType.date;
			return ZodParsedType.object;
		default: return ZodParsedType.unknown;
	}
};
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/ZodError.js
var ZodIssueCode = util.arrayToEnum([
	"invalid_type",
	"invalid_literal",
	"custom",
	"invalid_union",
	"invalid_union_discriminator",
	"invalid_enum_value",
	"unrecognized_keys",
	"invalid_arguments",
	"invalid_return_type",
	"invalid_date",
	"invalid_string",
	"too_small",
	"too_big",
	"invalid_intersection_types",
	"not_multiple_of",
	"not_finite"
]);
var ZodError = class ZodError extends Error {
	get errors() {
		return this.issues;
	}
	constructor(issues) {
		super();
		this.issues = [];
		this.addIssue = (sub) => {
			this.issues = [...this.issues, sub];
		};
		this.addIssues = (subs = []) => {
			this.issues = [...this.issues, ...subs];
		};
		const actualProto = new.target.prototype;
		if (Object.setPrototypeOf) Object.setPrototypeOf(this, actualProto);
		else this.__proto__ = actualProto;
		this.name = "ZodError";
		this.issues = issues;
	}
	format(_mapper) {
		const mapper = _mapper || function(issue) {
			return issue.message;
		};
		const fieldErrors = { _errors: [] };
		const processError = (error) => {
			for (const issue of error.issues) if (issue.code === "invalid_union") issue.unionErrors.map(processError);
			else if (issue.code === "invalid_return_type") processError(issue.returnTypeError);
			else if (issue.code === "invalid_arguments") processError(issue.argumentsError);
			else if (issue.path.length === 0) fieldErrors._errors.push(mapper(issue));
			else {
				let curr = fieldErrors;
				let i = 0;
				while (i < issue.path.length) {
					const el = issue.path[i];
					if (!(i === issue.path.length - 1)) curr[el] = curr[el] || { _errors: [] };
					else {
						curr[el] = curr[el] || { _errors: [] };
						curr[el]._errors.push(mapper(issue));
					}
					curr = curr[el];
					i++;
				}
			}
		};
		processError(this);
		return fieldErrors;
	}
	static assert(value) {
		if (!(value instanceof ZodError)) throw new Error(`Not a ZodError: ${value}`);
	}
	toString() {
		return this.message;
	}
	get message() {
		return JSON.stringify(this.issues, util.jsonStringifyReplacer, 2);
	}
	get isEmpty() {
		return this.issues.length === 0;
	}
	flatten(mapper = (issue) => issue.message) {
		const fieldErrors = {};
		const formErrors = [];
		for (const sub of this.issues) if (sub.path.length > 0) {
			const firstEl = sub.path[0];
			fieldErrors[firstEl] = fieldErrors[firstEl] || [];
			fieldErrors[firstEl].push(mapper(sub));
		} else formErrors.push(mapper(sub));
		return {
			formErrors,
			fieldErrors
		};
	}
	get formErrors() {
		return this.flatten();
	}
};
ZodError.create = (issues) => {
	return new ZodError(issues);
};
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/locales/en.js
var errorMap = (issue, _ctx) => {
	let message;
	switch (issue.code) {
		case ZodIssueCode.invalid_type:
			if (issue.received === ZodParsedType.undefined) message = "Required";
			else message = `Expected ${issue.expected}, received ${issue.received}`;
			break;
		case ZodIssueCode.invalid_literal:
			message = `Invalid literal value, expected ${JSON.stringify(issue.expected, util.jsonStringifyReplacer)}`;
			break;
		case ZodIssueCode.unrecognized_keys:
			message = `Unrecognized key(s) in object: ${util.joinValues(issue.keys, ", ")}`;
			break;
		case ZodIssueCode.invalid_union:
			message = `Invalid input`;
			break;
		case ZodIssueCode.invalid_union_discriminator:
			message = `Invalid discriminator value. Expected ${util.joinValues(issue.options)}`;
			break;
		case ZodIssueCode.invalid_enum_value:
			message = `Invalid enum value. Expected ${util.joinValues(issue.options)}, received '${issue.received}'`;
			break;
		case ZodIssueCode.invalid_arguments:
			message = `Invalid function arguments`;
			break;
		case ZodIssueCode.invalid_return_type:
			message = `Invalid function return type`;
			break;
		case ZodIssueCode.invalid_date:
			message = `Invalid date`;
			break;
		case ZodIssueCode.invalid_string:
			if (typeof issue.validation === "object") {
				if ("includes" in issue.validation) {
					message = `Invalid input: must include "${issue.validation.includes}"`;
					if (typeof issue.validation.position === "number") message = `${message} at one or more positions greater than or equal to ${issue.validation.position}`;
				} else if ("startsWith" in issue.validation) message = `Invalid input: must start with "${issue.validation.startsWith}"`;
				else if ("endsWith" in issue.validation) message = `Invalid input: must end with "${issue.validation.endsWith}"`;
				else util.assertNever(issue.validation);
			} else if (issue.validation !== "regex") message = `Invalid ${issue.validation}`;
			else message = "Invalid";
			break;
		case ZodIssueCode.too_small:
			if (issue.type === "array") message = `Array must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `more than`} ${issue.minimum} element(s)`;
			else if (issue.type === "string") message = `String must contain ${issue.exact ? "exactly" : issue.inclusive ? `at least` : `over`} ${issue.minimum} character(s)`;
			else if (issue.type === "number") message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
			else if (issue.type === "bigint") message = `Number must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${issue.minimum}`;
			else if (issue.type === "date") message = `Date must be ${issue.exact ? `exactly equal to ` : issue.inclusive ? `greater than or equal to ` : `greater than `}${new Date(Number(issue.minimum))}`;
			else message = "Invalid input";
			break;
		case ZodIssueCode.too_big:
			if (issue.type === "array") message = `Array must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `less than`} ${issue.maximum} element(s)`;
			else if (issue.type === "string") message = `String must contain ${issue.exact ? `exactly` : issue.inclusive ? `at most` : `under`} ${issue.maximum} character(s)`;
			else if (issue.type === "number") message = `Number must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
			else if (issue.type === "bigint") message = `BigInt must be ${issue.exact ? `exactly` : issue.inclusive ? `less than or equal to` : `less than`} ${issue.maximum}`;
			else if (issue.type === "date") message = `Date must be ${issue.exact ? `exactly` : issue.inclusive ? `smaller than or equal to` : `smaller than`} ${new Date(Number(issue.maximum))}`;
			else message = "Invalid input";
			break;
		case ZodIssueCode.custom:
			message = `Invalid input`;
			break;
		case ZodIssueCode.invalid_intersection_types:
			message = `Intersection results could not be merged`;
			break;
		case ZodIssueCode.not_multiple_of:
			message = `Number must be a multiple of ${issue.multipleOf}`;
			break;
		case ZodIssueCode.not_finite:
			message = "Number must be finite";
			break;
		default:
			message = _ctx.defaultError;
			util.assertNever(issue);
	}
	return { message };
};
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/errors.js
var overrideErrorMap = errorMap;
function getErrorMap() {
	return overrideErrorMap;
}
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/parseUtil.js
var makeIssue = (params) => {
	const { data, path, errorMaps, issueData } = params;
	const fullPath = [...path, ...issueData.path || []];
	const fullIssue = {
		...issueData,
		path: fullPath
	};
	if (issueData.message !== void 0) return {
		...issueData,
		path: fullPath,
		message: issueData.message
	};
	let errorMessage = "";
	const maps = errorMaps.filter((m) => !!m).slice().reverse();
	for (const map of maps) errorMessage = map(fullIssue, {
		data,
		defaultError: errorMessage
	}).message;
	return {
		...issueData,
		path: fullPath,
		message: errorMessage
	};
};
function addIssueToContext(ctx, issueData) {
	const overrideMap = getErrorMap();
	const issue = makeIssue({
		issueData,
		data: ctx.data,
		path: ctx.path,
		errorMaps: [
			ctx.common.contextualErrorMap,
			ctx.schemaErrorMap,
			overrideMap,
			overrideMap === errorMap ? void 0 : errorMap
		].filter((x) => !!x)
	});
	ctx.common.issues.push(issue);
}
var ParseStatus = class ParseStatus {
	constructor() {
		this.value = "valid";
	}
	dirty() {
		if (this.value === "valid") this.value = "dirty";
	}
	abort() {
		if (this.value !== "aborted") this.value = "aborted";
	}
	static mergeArray(status, results) {
		const arrayValue = [];
		for (const s of results) {
			if (s.status === "aborted") return INVALID;
			if (s.status === "dirty") status.dirty();
			arrayValue.push(s.value);
		}
		return {
			status: status.value,
			value: arrayValue
		};
	}
	static async mergeObjectAsync(status, pairs) {
		const syncPairs = [];
		for (const pair of pairs) {
			const key = await pair.key;
			const value = await pair.value;
			syncPairs.push({
				key,
				value
			});
		}
		return ParseStatus.mergeObjectSync(status, syncPairs);
	}
	static mergeObjectSync(status, pairs) {
		const finalObject = {};
		for (const pair of pairs) {
			const { key, value } = pair;
			if (key.status === "aborted") return INVALID;
			if (value.status === "aborted") return INVALID;
			if (key.status === "dirty") status.dirty();
			if (value.status === "dirty") status.dirty();
			if (key.value !== "__proto__" && (typeof value.value !== "undefined" || pair.alwaysSet)) finalObject[key.value] = value.value;
		}
		return {
			status: status.value,
			value: finalObject
		};
	}
};
var INVALID = Object.freeze({ status: "aborted" });
var DIRTY = (value) => ({
	status: "dirty",
	value
});
var OK = (value) => ({
	status: "valid",
	value
});
var isAborted = (x) => x.status === "aborted";
var isDirty = (x) => x.status === "dirty";
var isValid = (x) => x.status === "valid";
var isAsync = (x) => typeof Promise !== "undefined" && x instanceof Promise;
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/helpers/errorUtil.js
var errorUtil;
(function(errorUtil) {
	errorUtil.errToObj = (message) => typeof message === "string" ? { message } : message || {};
	errorUtil.toString = (message) => typeof message === "string" ? message : message?.message;
})(errorUtil || (errorUtil = {}));
//#endregion
//#region ../node_modules/.pnpm/zod@3.25.76/node_modules/zod/v3/types.js
var ParseInputLazyPath = class {
	constructor(parent, value, path, key) {
		this._cachedPath = [];
		this.parent = parent;
		this.data = value;
		this._path = path;
		this._key = key;
	}
	get path() {
		if (!this._cachedPath.length) {
			if (Array.isArray(this._key)) this._cachedPath.push(...this._path, ...this._key);
			else this._cachedPath.push(...this._path, this._key);
		}
		return this._cachedPath;
	}
};
var handleResult = (ctx, result) => {
	if (isValid(result)) return {
		success: true,
		data: result.value
	};
	else {
		if (!ctx.common.issues.length) throw new Error("Validation failed but no issues detected.");
		return {
			success: false,
			get error() {
				if (this._error) return this._error;
				const error = new ZodError(ctx.common.issues);
				this._error = error;
				return this._error;
			}
		};
	}
};
function processCreateParams(params) {
	if (!params) return {};
	const { errorMap, invalid_type_error, required_error, description } = params;
	if (errorMap && (invalid_type_error || required_error)) throw new Error(`Can't use "invalid_type_error" or "required_error" in conjunction with custom error map.`);
	if (errorMap) return {
		errorMap,
		description
	};
	const customMap = (iss, ctx) => {
		const { message } = params;
		if (iss.code === "invalid_enum_value") return { message: message ?? ctx.defaultError };
		if (typeof ctx.data === "undefined") return { message: message ?? required_error ?? ctx.defaultError };
		if (iss.code !== "invalid_type") return { message: ctx.defaultError };
		return { message: message ?? invalid_type_error ?? ctx.defaultError };
	};
	return {
		errorMap: customMap,
		description
	};
}
var ZodType = class {
	get description() {
		return this._def.description;
	}
	_getType(input) {
		return getParsedType(input.data);
	}
	_getOrReturnCtx(input, ctx) {
		return ctx || {
			common: input.parent.common,
			data: input.data,
			parsedType: getParsedType(input.data),
			schemaErrorMap: this._def.errorMap,
			path: input.path,
			parent: input.parent
		};
	}
	_processInputParams(input) {
		return {
			status: new ParseStatus(),
			ctx: {
				common: input.parent.common,
				data: input.data,
				parsedType: getParsedType(input.data),
				schemaErrorMap: this._def.errorMap,
				path: input.path,
				parent: input.parent
			}
		};
	}
	_parseSync(input) {
		const result = this._parse(input);
		if (isAsync(result)) throw new Error("Synchronous parse encountered promise.");
		return result;
	}
	_parseAsync(input) {
		const result = this._parse(input);
		return Promise.resolve(result);
	}
	parse(data, params) {
		const result = this.safeParse(data, params);
		if (result.success) return result.data;
		throw result.error;
	}
	safeParse(data, params) {
		const ctx = {
			common: {
				issues: [],
				async: params?.async ?? false,
				contextualErrorMap: params?.errorMap
			},
			path: params?.path || [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		return handleResult(ctx, this._parseSync({
			data,
			path: ctx.path,
			parent: ctx
		}));
	}
	"~validate"(data) {
		const ctx = {
			common: {
				issues: [],
				async: !!this["~standard"].async
			},
			path: [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		if (!this["~standard"].async) try {
			const result = this._parseSync({
				data,
				path: [],
				parent: ctx
			});
			return isValid(result) ? { value: result.value } : { issues: ctx.common.issues };
		} catch (err) {
			if (err?.message?.toLowerCase()?.includes("encountered")) this["~standard"].async = true;
			ctx.common = {
				issues: [],
				async: true
			};
		}
		return this._parseAsync({
			data,
			path: [],
			parent: ctx
		}).then((result) => isValid(result) ? { value: result.value } : { issues: ctx.common.issues });
	}
	async parseAsync(data, params) {
		const result = await this.safeParseAsync(data, params);
		if (result.success) return result.data;
		throw result.error;
	}
	async safeParseAsync(data, params) {
		const ctx = {
			common: {
				issues: [],
				contextualErrorMap: params?.errorMap,
				async: true
			},
			path: params?.path || [],
			schemaErrorMap: this._def.errorMap,
			parent: null,
			data,
			parsedType: getParsedType(data)
		};
		const maybeAsyncResult = this._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
		return handleResult(ctx, await (isAsync(maybeAsyncResult) ? maybeAsyncResult : Promise.resolve(maybeAsyncResult)));
	}
	refine(check, message) {
		const getIssueProperties = (val) => {
			if (typeof message === "string" || typeof message === "undefined") return { message };
			else if (typeof message === "function") return message(val);
			else return message;
		};
		return this._refinement((val, ctx) => {
			const result = check(val);
			const setError = () => ctx.addIssue({
				code: ZodIssueCode.custom,
				...getIssueProperties(val)
			});
			if (typeof Promise !== "undefined" && result instanceof Promise) return result.then((data) => {
				if (!data) {
					setError();
					return false;
				} else return true;
			});
			if (!result) {
				setError();
				return false;
			} else return true;
		});
	}
	refinement(check, refinementData) {
		return this._refinement((val, ctx) => {
			if (!check(val)) {
				ctx.addIssue(typeof refinementData === "function" ? refinementData(val, ctx) : refinementData);
				return false;
			} else return true;
		});
	}
	_refinement(refinement) {
		return new ZodEffects({
			schema: this,
			typeName: ZodFirstPartyTypeKind.ZodEffects,
			effect: {
				type: "refinement",
				refinement
			}
		});
	}
	superRefine(refinement) {
		return this._refinement(refinement);
	}
	constructor(def) {
		/** Alias of safeParseAsync */
		this.spa = this.safeParseAsync;
		this._def = def;
		this.parse = this.parse.bind(this);
		this.safeParse = this.safeParse.bind(this);
		this.parseAsync = this.parseAsync.bind(this);
		this.safeParseAsync = this.safeParseAsync.bind(this);
		this.spa = this.spa.bind(this);
		this.refine = this.refine.bind(this);
		this.refinement = this.refinement.bind(this);
		this.superRefine = this.superRefine.bind(this);
		this.optional = this.optional.bind(this);
		this.nullable = this.nullable.bind(this);
		this.nullish = this.nullish.bind(this);
		this.array = this.array.bind(this);
		this.promise = this.promise.bind(this);
		this.or = this.or.bind(this);
		this.and = this.and.bind(this);
		this.transform = this.transform.bind(this);
		this.brand = this.brand.bind(this);
		this.default = this.default.bind(this);
		this.catch = this.catch.bind(this);
		this.describe = this.describe.bind(this);
		this.pipe = this.pipe.bind(this);
		this.readonly = this.readonly.bind(this);
		this.isNullable = this.isNullable.bind(this);
		this.isOptional = this.isOptional.bind(this);
		this["~standard"] = {
			version: 1,
			vendor: "zod",
			validate: (data) => this["~validate"](data)
		};
	}
	optional() {
		return ZodOptional.create(this, this._def);
	}
	nullable() {
		return ZodNullable.create(this, this._def);
	}
	nullish() {
		return this.nullable().optional();
	}
	array() {
		return ZodArray.create(this);
	}
	promise() {
		return ZodPromise.create(this, this._def);
	}
	or(option) {
		return ZodUnion.create([this, option], this._def);
	}
	and(incoming) {
		return ZodIntersection.create(this, incoming, this._def);
	}
	transform(transform) {
		return new ZodEffects({
			...processCreateParams(this._def),
			schema: this,
			typeName: ZodFirstPartyTypeKind.ZodEffects,
			effect: {
				type: "transform",
				transform
			}
		});
	}
	default(def) {
		const defaultValueFunc = typeof def === "function" ? def : () => def;
		return new ZodDefault({
			...processCreateParams(this._def),
			innerType: this,
			defaultValue: defaultValueFunc,
			typeName: ZodFirstPartyTypeKind.ZodDefault
		});
	}
	brand() {
		return new ZodBranded({
			typeName: ZodFirstPartyTypeKind.ZodBranded,
			type: this,
			...processCreateParams(this._def)
		});
	}
	catch(def) {
		const catchValueFunc = typeof def === "function" ? def : () => def;
		return new ZodCatch({
			...processCreateParams(this._def),
			innerType: this,
			catchValue: catchValueFunc,
			typeName: ZodFirstPartyTypeKind.ZodCatch
		});
	}
	describe(description) {
		const This = this.constructor;
		return new This({
			...this._def,
			description
		});
	}
	pipe(target) {
		return ZodPipeline.create(this, target);
	}
	readonly() {
		return ZodReadonly.create(this);
	}
	isOptional() {
		return this.safeParse(void 0).success;
	}
	isNullable() {
		return this.safeParse(null).success;
	}
};
var cuidRegex = /^c[^\s-]{8,}$/i;
var cuid2Regex = /^[0-9a-z]+$/;
var ulidRegex = /^[0-9A-HJKMNP-TV-Z]{26}$/i;
var uuidRegex = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/i;
var nanoidRegex = /^[a-z0-9_-]{21}$/i;
var jwtRegex = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]*$/;
var durationRegex = /^[-+]?P(?!$)(?:(?:[-+]?\d+Y)|(?:[-+]?\d+[.,]\d+Y$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:(?:[-+]?\d+W)|(?:[-+]?\d+[.,]\d+W$))?(?:(?:[-+]?\d+D)|(?:[-+]?\d+[.,]\d+D$))?(?:T(?=[\d+-])(?:(?:[-+]?\d+H)|(?:[-+]?\d+[.,]\d+H$))?(?:(?:[-+]?\d+M)|(?:[-+]?\d+[.,]\d+M$))?(?:[-+]?\d+(?:[.,]\d+)?S)?)??$/;
var emailRegex = /^(?!\.)(?!.*\.\.)([A-Z0-9_'+\-\.]*)[A-Z0-9_+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}$/i;
var _emojiRegex = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
var emojiRegex;
var ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv4CidrRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/(3[0-2]|[12]?[0-9])$/;
var ipv6Regex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))$/;
var ipv6CidrRegex = /^(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64Regex = /^([0-9a-zA-Z+/]{4})*(([0-9a-zA-Z+/]{2}==)|([0-9a-zA-Z+/]{3}=))?$/;
var base64urlRegex = /^([0-9a-zA-Z-_]{4})*(([0-9a-zA-Z-_]{2}(==)?)|([0-9a-zA-Z-_]{3}(=)?))?$/;
var dateRegexSource = `((\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-((0[13578]|1[02])-(0[1-9]|[12]\\d|3[01])|(0[469]|11)-(0[1-9]|[12]\\d|30)|(02)-(0[1-9]|1\\d|2[0-8])))`;
var dateRegex = new RegExp(`^${dateRegexSource}$`);
function timeRegexSource(args) {
	let secondsRegexSource = `[0-5]\\d`;
	if (args.precision) secondsRegexSource = `${secondsRegexSource}\\.\\d{${args.precision}}`;
	else if (args.precision == null) secondsRegexSource = `${secondsRegexSource}(\\.\\d+)?`;
	const secondsQuantifier = args.precision ? "+" : "?";
	return `([01]\\d|2[0-3]):[0-5]\\d(:${secondsRegexSource})${secondsQuantifier}`;
}
function timeRegex(args) {
	return new RegExp(`^${timeRegexSource(args)}$`);
}
function datetimeRegex(args) {
	let regex = `${dateRegexSource}T${timeRegexSource(args)}`;
	const opts = [];
	opts.push(args.local ? `Z?` : `Z`);
	if (args.offset) opts.push(`([+-]\\d{2}:?\\d{2})`);
	regex = `${regex}(${opts.join("|")})`;
	return new RegExp(`^${regex}$`);
}
function isValidIP(ip, version) {
	if ((version === "v4" || !version) && ipv4Regex.test(ip)) return true;
	if ((version === "v6" || !version) && ipv6Regex.test(ip)) return true;
	return false;
}
function isValidJWT(jwt, alg) {
	if (!jwtRegex.test(jwt)) return false;
	try {
		const [header] = jwt.split(".");
		if (!header) return false;
		const base64 = header.replace(/-/g, "+").replace(/_/g, "/").padEnd(header.length + (4 - header.length % 4) % 4, "=");
		const decoded = JSON.parse(atob(base64));
		if (typeof decoded !== "object" || decoded === null) return false;
		if ("typ" in decoded && decoded?.typ !== "JWT") return false;
		if (!decoded.alg) return false;
		if (alg && decoded.alg !== alg) return false;
		return true;
	} catch {
		return false;
	}
}
function isValidCidr(ip, version) {
	if ((version === "v4" || !version) && ipv4CidrRegex.test(ip)) return true;
	if ((version === "v6" || !version) && ipv6CidrRegex.test(ip)) return true;
	return false;
}
var ZodString = class ZodString extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = String(input.data);
		if (this._getType(input) !== ZodParsedType.string) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.string,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const status = new ParseStatus();
		let ctx = void 0;
		for (const check of this._def.checks) if (check.kind === "min") {
			if (input.data.length < check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "string",
					inclusive: true,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (input.data.length > check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "string",
					inclusive: true,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "length") {
			const tooBig = input.data.length > check.value;
			const tooSmall = input.data.length < check.value;
			if (tooBig || tooSmall) {
				ctx = this._getOrReturnCtx(input, ctx);
				if (tooBig) addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "string",
					inclusive: true,
					exact: true,
					message: check.message
				});
				else if (tooSmall) addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "string",
					inclusive: true,
					exact: true,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "email") {
			if (!emailRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "email",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "emoji") {
			if (!emojiRegex) emojiRegex = new RegExp(_emojiRegex, "u");
			if (!emojiRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "emoji",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "uuid") {
			if (!uuidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "uuid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "nanoid") {
			if (!nanoidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "nanoid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cuid") {
			if (!cuidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cuid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cuid2") {
			if (!cuid2Regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cuid2",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "ulid") {
			if (!ulidRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "ulid",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "url") try {
			new URL(input.data);
		} catch {
			ctx = this._getOrReturnCtx(input, ctx);
			addIssueToContext(ctx, {
				validation: "url",
				code: ZodIssueCode.invalid_string,
				message: check.message
			});
			status.dirty();
		}
		else if (check.kind === "regex") {
			check.regex.lastIndex = 0;
			if (!check.regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "regex",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "trim") input.data = input.data.trim();
		else if (check.kind === "includes") {
			if (!input.data.includes(check.value, check.position)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: {
						includes: check.value,
						position: check.position
					},
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "toLowerCase") input.data = input.data.toLowerCase();
		else if (check.kind === "toUpperCase") input.data = input.data.toUpperCase();
		else if (check.kind === "startsWith") {
			if (!input.data.startsWith(check.value)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: { startsWith: check.value },
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "endsWith") {
			if (!input.data.endsWith(check.value)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: { endsWith: check.value },
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "datetime") {
			if (!datetimeRegex(check).test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "datetime",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "date") {
			if (!dateRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "date",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "time") {
			if (!timeRegex(check).test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_string,
					validation: "time",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "duration") {
			if (!durationRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "duration",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "ip") {
			if (!isValidIP(input.data, check.version)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "ip",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "jwt") {
			if (!isValidJWT(input.data, check.alg)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "jwt",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "cidr") {
			if (!isValidCidr(input.data, check.version)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "cidr",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "base64") {
			if (!base64Regex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "base64",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "base64url") {
			if (!base64urlRegex.test(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					validation: "base64url",
					code: ZodIssueCode.invalid_string,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	_regex(regex, validation, message) {
		return this.refinement((data) => regex.test(data), {
			validation,
			code: ZodIssueCode.invalid_string,
			...errorUtil.errToObj(message)
		});
	}
	_addCheck(check) {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	email(message) {
		return this._addCheck({
			kind: "email",
			...errorUtil.errToObj(message)
		});
	}
	url(message) {
		return this._addCheck({
			kind: "url",
			...errorUtil.errToObj(message)
		});
	}
	emoji(message) {
		return this._addCheck({
			kind: "emoji",
			...errorUtil.errToObj(message)
		});
	}
	uuid(message) {
		return this._addCheck({
			kind: "uuid",
			...errorUtil.errToObj(message)
		});
	}
	nanoid(message) {
		return this._addCheck({
			kind: "nanoid",
			...errorUtil.errToObj(message)
		});
	}
	cuid(message) {
		return this._addCheck({
			kind: "cuid",
			...errorUtil.errToObj(message)
		});
	}
	cuid2(message) {
		return this._addCheck({
			kind: "cuid2",
			...errorUtil.errToObj(message)
		});
	}
	ulid(message) {
		return this._addCheck({
			kind: "ulid",
			...errorUtil.errToObj(message)
		});
	}
	base64(message) {
		return this._addCheck({
			kind: "base64",
			...errorUtil.errToObj(message)
		});
	}
	base64url(message) {
		return this._addCheck({
			kind: "base64url",
			...errorUtil.errToObj(message)
		});
	}
	jwt(options) {
		return this._addCheck({
			kind: "jwt",
			...errorUtil.errToObj(options)
		});
	}
	ip(options) {
		return this._addCheck({
			kind: "ip",
			...errorUtil.errToObj(options)
		});
	}
	cidr(options) {
		return this._addCheck({
			kind: "cidr",
			...errorUtil.errToObj(options)
		});
	}
	datetime(options) {
		if (typeof options === "string") return this._addCheck({
			kind: "datetime",
			precision: null,
			offset: false,
			local: false,
			message: options
		});
		return this._addCheck({
			kind: "datetime",
			precision: typeof options?.precision === "undefined" ? null : options?.precision,
			offset: options?.offset ?? false,
			local: options?.local ?? false,
			...errorUtil.errToObj(options?.message)
		});
	}
	date(message) {
		return this._addCheck({
			kind: "date",
			message
		});
	}
	time(options) {
		if (typeof options === "string") return this._addCheck({
			kind: "time",
			precision: null,
			message: options
		});
		return this._addCheck({
			kind: "time",
			precision: typeof options?.precision === "undefined" ? null : options?.precision,
			...errorUtil.errToObj(options?.message)
		});
	}
	duration(message) {
		return this._addCheck({
			kind: "duration",
			...errorUtil.errToObj(message)
		});
	}
	regex(regex, message) {
		return this._addCheck({
			kind: "regex",
			regex,
			...errorUtil.errToObj(message)
		});
	}
	includes(value, options) {
		return this._addCheck({
			kind: "includes",
			value,
			position: options?.position,
			...errorUtil.errToObj(options?.message)
		});
	}
	startsWith(value, message) {
		return this._addCheck({
			kind: "startsWith",
			value,
			...errorUtil.errToObj(message)
		});
	}
	endsWith(value, message) {
		return this._addCheck({
			kind: "endsWith",
			value,
			...errorUtil.errToObj(message)
		});
	}
	min(minLength, message) {
		return this._addCheck({
			kind: "min",
			value: minLength,
			...errorUtil.errToObj(message)
		});
	}
	max(maxLength, message) {
		return this._addCheck({
			kind: "max",
			value: maxLength,
			...errorUtil.errToObj(message)
		});
	}
	length(len, message) {
		return this._addCheck({
			kind: "length",
			value: len,
			...errorUtil.errToObj(message)
		});
	}
	/**
	* Equivalent to `.min(1)`
	*/
	nonempty(message) {
		return this.min(1, errorUtil.errToObj(message));
	}
	trim() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "trim" }]
		});
	}
	toLowerCase() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "toLowerCase" }]
		});
	}
	toUpperCase() {
		return new ZodString({
			...this._def,
			checks: [...this._def.checks, { kind: "toUpperCase" }]
		});
	}
	get isDatetime() {
		return !!this._def.checks.find((ch) => ch.kind === "datetime");
	}
	get isDate() {
		return !!this._def.checks.find((ch) => ch.kind === "date");
	}
	get isTime() {
		return !!this._def.checks.find((ch) => ch.kind === "time");
	}
	get isDuration() {
		return !!this._def.checks.find((ch) => ch.kind === "duration");
	}
	get isEmail() {
		return !!this._def.checks.find((ch) => ch.kind === "email");
	}
	get isURL() {
		return !!this._def.checks.find((ch) => ch.kind === "url");
	}
	get isEmoji() {
		return !!this._def.checks.find((ch) => ch.kind === "emoji");
	}
	get isUUID() {
		return !!this._def.checks.find((ch) => ch.kind === "uuid");
	}
	get isNANOID() {
		return !!this._def.checks.find((ch) => ch.kind === "nanoid");
	}
	get isCUID() {
		return !!this._def.checks.find((ch) => ch.kind === "cuid");
	}
	get isCUID2() {
		return !!this._def.checks.find((ch) => ch.kind === "cuid2");
	}
	get isULID() {
		return !!this._def.checks.find((ch) => ch.kind === "ulid");
	}
	get isIP() {
		return !!this._def.checks.find((ch) => ch.kind === "ip");
	}
	get isCIDR() {
		return !!this._def.checks.find((ch) => ch.kind === "cidr");
	}
	get isBase64() {
		return !!this._def.checks.find((ch) => ch.kind === "base64");
	}
	get isBase64url() {
		return !!this._def.checks.find((ch) => ch.kind === "base64url");
	}
	get minLength() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxLength() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
};
ZodString.create = (params) => {
	return new ZodString({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodString,
		coerce: params?.coerce ?? false,
		...processCreateParams(params)
	});
};
function floatSafeRemainder(val, step) {
	const valDecCount = (val.toString().split(".")[1] || "").length;
	const stepDecCount = (step.toString().split(".")[1] || "").length;
	const decCount = valDecCount > stepDecCount ? valDecCount : stepDecCount;
	return Number.parseInt(val.toFixed(decCount).replace(".", "")) % Number.parseInt(step.toFixed(decCount).replace(".", "")) / 10 ** decCount;
}
var ZodNumber = class ZodNumber extends ZodType {
	constructor() {
		super(...arguments);
		this.min = this.gte;
		this.max = this.lte;
		this.step = this.multipleOf;
	}
	_parse(input) {
		if (this._def.coerce) input.data = Number(input.data);
		if (this._getType(input) !== ZodParsedType.number) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.number,
				received: ctx.parsedType
			});
			return INVALID;
		}
		let ctx = void 0;
		const status = new ParseStatus();
		for (const check of this._def.checks) if (check.kind === "int") {
			if (!util.isInteger(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.invalid_type,
					expected: "integer",
					received: "float",
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "min") {
			if (check.inclusive ? input.data < check.value : input.data <= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: check.value,
					type: "number",
					inclusive: check.inclusive,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (check.inclusive ? input.data > check.value : input.data >= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: check.value,
					type: "number",
					inclusive: check.inclusive,
					exact: false,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "multipleOf") {
			if (floatSafeRemainder(input.data, check.value) !== 0) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_multiple_of,
					multipleOf: check.value,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "finite") {
			if (!Number.isFinite(input.data)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_finite,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	gte(value, message) {
		return this.setLimit("min", value, true, errorUtil.toString(message));
	}
	gt(value, message) {
		return this.setLimit("min", value, false, errorUtil.toString(message));
	}
	lte(value, message) {
		return this.setLimit("max", value, true, errorUtil.toString(message));
	}
	lt(value, message) {
		return this.setLimit("max", value, false, errorUtil.toString(message));
	}
	setLimit(kind, value, inclusive, message) {
		return new ZodNumber({
			...this._def,
			checks: [...this._def.checks, {
				kind,
				value,
				inclusive,
				message: errorUtil.toString(message)
			}]
		});
	}
	_addCheck(check) {
		return new ZodNumber({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	int(message) {
		return this._addCheck({
			kind: "int",
			message: errorUtil.toString(message)
		});
	}
	positive(message) {
		return this._addCheck({
			kind: "min",
			value: 0,
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	negative(message) {
		return this._addCheck({
			kind: "max",
			value: 0,
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	nonpositive(message) {
		return this._addCheck({
			kind: "max",
			value: 0,
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	nonnegative(message) {
		return this._addCheck({
			kind: "min",
			value: 0,
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	multipleOf(value, message) {
		return this._addCheck({
			kind: "multipleOf",
			value,
			message: errorUtil.toString(message)
		});
	}
	finite(message) {
		return this._addCheck({
			kind: "finite",
			message: errorUtil.toString(message)
		});
	}
	safe(message) {
		return this._addCheck({
			kind: "min",
			inclusive: true,
			value: Number.MIN_SAFE_INTEGER,
			message: errorUtil.toString(message)
		})._addCheck({
			kind: "max",
			inclusive: true,
			value: Number.MAX_SAFE_INTEGER,
			message: errorUtil.toString(message)
		});
	}
	get minValue() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxValue() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
	get isInt() {
		return !!this._def.checks.find((ch) => ch.kind === "int" || ch.kind === "multipleOf" && util.isInteger(ch.value));
	}
	get isFinite() {
		let max = null;
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "finite" || ch.kind === "int" || ch.kind === "multipleOf") return true;
		else if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		} else if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return Number.isFinite(min) && Number.isFinite(max);
	}
};
ZodNumber.create = (params) => {
	return new ZodNumber({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodNumber,
		coerce: params?.coerce || false,
		...processCreateParams(params)
	});
};
var ZodBigInt = class ZodBigInt extends ZodType {
	constructor() {
		super(...arguments);
		this.min = this.gte;
		this.max = this.lte;
	}
	_parse(input) {
		if (this._def.coerce) try {
			input.data = BigInt(input.data);
		} catch {
			return this._getInvalidInput(input);
		}
		if (this._getType(input) !== ZodParsedType.bigint) return this._getInvalidInput(input);
		let ctx = void 0;
		const status = new ParseStatus();
		for (const check of this._def.checks) if (check.kind === "min") {
			if (check.inclusive ? input.data < check.value : input.data <= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					type: "bigint",
					minimum: check.value,
					inclusive: check.inclusive,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (check.inclusive ? input.data > check.value : input.data >= check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					type: "bigint",
					maximum: check.value,
					inclusive: check.inclusive,
					message: check.message
				});
				status.dirty();
			}
		} else if (check.kind === "multipleOf") {
			if (input.data % check.value !== BigInt(0)) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.not_multiple_of,
					multipleOf: check.value,
					message: check.message
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: input.data
		};
	}
	_getInvalidInput(input) {
		const ctx = this._getOrReturnCtx(input);
		addIssueToContext(ctx, {
			code: ZodIssueCode.invalid_type,
			expected: ZodParsedType.bigint,
			received: ctx.parsedType
		});
		return INVALID;
	}
	gte(value, message) {
		return this.setLimit("min", value, true, errorUtil.toString(message));
	}
	gt(value, message) {
		return this.setLimit("min", value, false, errorUtil.toString(message));
	}
	lte(value, message) {
		return this.setLimit("max", value, true, errorUtil.toString(message));
	}
	lt(value, message) {
		return this.setLimit("max", value, false, errorUtil.toString(message));
	}
	setLimit(kind, value, inclusive, message) {
		return new ZodBigInt({
			...this._def,
			checks: [...this._def.checks, {
				kind,
				value,
				inclusive,
				message: errorUtil.toString(message)
			}]
		});
	}
	_addCheck(check) {
		return new ZodBigInt({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	positive(message) {
		return this._addCheck({
			kind: "min",
			value: BigInt(0),
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	negative(message) {
		return this._addCheck({
			kind: "max",
			value: BigInt(0),
			inclusive: false,
			message: errorUtil.toString(message)
		});
	}
	nonpositive(message) {
		return this._addCheck({
			kind: "max",
			value: BigInt(0),
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	nonnegative(message) {
		return this._addCheck({
			kind: "min",
			value: BigInt(0),
			inclusive: true,
			message: errorUtil.toString(message)
		});
	}
	multipleOf(value, message) {
		return this._addCheck({
			kind: "multipleOf",
			value,
			message: errorUtil.toString(message)
		});
	}
	get minValue() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min;
	}
	get maxValue() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max;
	}
};
ZodBigInt.create = (params) => {
	return new ZodBigInt({
		checks: [],
		typeName: ZodFirstPartyTypeKind.ZodBigInt,
		coerce: params?.coerce ?? false,
		...processCreateParams(params)
	});
};
var ZodBoolean = class extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = Boolean(input.data);
		if (this._getType(input) !== ZodParsedType.boolean) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.boolean,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodBoolean.create = (params) => {
	return new ZodBoolean({
		typeName: ZodFirstPartyTypeKind.ZodBoolean,
		coerce: params?.coerce || false,
		...processCreateParams(params)
	});
};
var ZodDate = class ZodDate extends ZodType {
	_parse(input) {
		if (this._def.coerce) input.data = new Date(input.data);
		if (this._getType(input) !== ZodParsedType.date) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.date,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (Number.isNaN(input.data.getTime())) {
			addIssueToContext(this._getOrReturnCtx(input), { code: ZodIssueCode.invalid_date });
			return INVALID;
		}
		const status = new ParseStatus();
		let ctx = void 0;
		for (const check of this._def.checks) if (check.kind === "min") {
			if (input.data.getTime() < check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					message: check.message,
					inclusive: true,
					exact: false,
					minimum: check.value,
					type: "date"
				});
				status.dirty();
			}
		} else if (check.kind === "max") {
			if (input.data.getTime() > check.value) {
				ctx = this._getOrReturnCtx(input, ctx);
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					message: check.message,
					inclusive: true,
					exact: false,
					maximum: check.value,
					type: "date"
				});
				status.dirty();
			}
		} else util.assertNever(check);
		return {
			status: status.value,
			value: new Date(input.data.getTime())
		};
	}
	_addCheck(check) {
		return new ZodDate({
			...this._def,
			checks: [...this._def.checks, check]
		});
	}
	min(minDate, message) {
		return this._addCheck({
			kind: "min",
			value: minDate.getTime(),
			message: errorUtil.toString(message)
		});
	}
	max(maxDate, message) {
		return this._addCheck({
			kind: "max",
			value: maxDate.getTime(),
			message: errorUtil.toString(message)
		});
	}
	get minDate() {
		let min = null;
		for (const ch of this._def.checks) if (ch.kind === "min") {
			if (min === null || ch.value > min) min = ch.value;
		}
		return min != null ? new Date(min) : null;
	}
	get maxDate() {
		let max = null;
		for (const ch of this._def.checks) if (ch.kind === "max") {
			if (max === null || ch.value < max) max = ch.value;
		}
		return max != null ? new Date(max) : null;
	}
};
ZodDate.create = (params) => {
	return new ZodDate({
		checks: [],
		coerce: params?.coerce || false,
		typeName: ZodFirstPartyTypeKind.ZodDate,
		...processCreateParams(params)
	});
};
var ZodSymbol = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.symbol) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.symbol,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodSymbol.create = (params) => {
	return new ZodSymbol({
		typeName: ZodFirstPartyTypeKind.ZodSymbol,
		...processCreateParams(params)
	});
};
var ZodUndefined = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.undefined) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.undefined,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodUndefined.create = (params) => {
	return new ZodUndefined({
		typeName: ZodFirstPartyTypeKind.ZodUndefined,
		...processCreateParams(params)
	});
};
var ZodNull = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.null) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.null,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodNull.create = (params) => {
	return new ZodNull({
		typeName: ZodFirstPartyTypeKind.ZodNull,
		...processCreateParams(params)
	});
};
var ZodAny = class extends ZodType {
	constructor() {
		super(...arguments);
		this._any = true;
	}
	_parse(input) {
		return OK(input.data);
	}
};
ZodAny.create = (params) => {
	return new ZodAny({
		typeName: ZodFirstPartyTypeKind.ZodAny,
		...processCreateParams(params)
	});
};
var ZodUnknown = class extends ZodType {
	constructor() {
		super(...arguments);
		this._unknown = true;
	}
	_parse(input) {
		return OK(input.data);
	}
};
ZodUnknown.create = (params) => {
	return new ZodUnknown({
		typeName: ZodFirstPartyTypeKind.ZodUnknown,
		...processCreateParams(params)
	});
};
var ZodNever = class extends ZodType {
	_parse(input) {
		const ctx = this._getOrReturnCtx(input);
		addIssueToContext(ctx, {
			code: ZodIssueCode.invalid_type,
			expected: ZodParsedType.never,
			received: ctx.parsedType
		});
		return INVALID;
	}
};
ZodNever.create = (params) => {
	return new ZodNever({
		typeName: ZodFirstPartyTypeKind.ZodNever,
		...processCreateParams(params)
	});
};
var ZodVoid = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.undefined) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.void,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK(input.data);
	}
};
ZodVoid.create = (params) => {
	return new ZodVoid({
		typeName: ZodFirstPartyTypeKind.ZodVoid,
		...processCreateParams(params)
	});
};
var ZodArray = class ZodArray extends ZodType {
	_parse(input) {
		const { ctx, status } = this._processInputParams(input);
		const def = this._def;
		if (ctx.parsedType !== ZodParsedType.array) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.array,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (def.exactLength !== null) {
			const tooBig = ctx.data.length > def.exactLength.value;
			const tooSmall = ctx.data.length < def.exactLength.value;
			if (tooBig || tooSmall) {
				addIssueToContext(ctx, {
					code: tooBig ? ZodIssueCode.too_big : ZodIssueCode.too_small,
					minimum: tooSmall ? def.exactLength.value : void 0,
					maximum: tooBig ? def.exactLength.value : void 0,
					type: "array",
					inclusive: true,
					exact: true,
					message: def.exactLength.message
				});
				status.dirty();
			}
		}
		if (def.minLength !== null) {
			if (ctx.data.length < def.minLength.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: def.minLength.value,
					type: "array",
					inclusive: true,
					exact: false,
					message: def.minLength.message
				});
				status.dirty();
			}
		}
		if (def.maxLength !== null) {
			if (ctx.data.length > def.maxLength.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: def.maxLength.value,
					type: "array",
					inclusive: true,
					exact: false,
					message: def.maxLength.message
				});
				status.dirty();
			}
		}
		if (ctx.common.async) return Promise.all([...ctx.data].map((item, i) => {
			return def.type._parseAsync(new ParseInputLazyPath(ctx, item, ctx.path, i));
		})).then((result) => {
			return ParseStatus.mergeArray(status, result);
		});
		const result = [...ctx.data].map((item, i) => {
			return def.type._parseSync(new ParseInputLazyPath(ctx, item, ctx.path, i));
		});
		return ParseStatus.mergeArray(status, result);
	}
	get element() {
		return this._def.type;
	}
	min(minLength, message) {
		return new ZodArray({
			...this._def,
			minLength: {
				value: minLength,
				message: errorUtil.toString(message)
			}
		});
	}
	max(maxLength, message) {
		return new ZodArray({
			...this._def,
			maxLength: {
				value: maxLength,
				message: errorUtil.toString(message)
			}
		});
	}
	length(len, message) {
		return new ZodArray({
			...this._def,
			exactLength: {
				value: len,
				message: errorUtil.toString(message)
			}
		});
	}
	nonempty(message) {
		return this.min(1, message);
	}
};
ZodArray.create = (schema, params) => {
	return new ZodArray({
		type: schema,
		minLength: null,
		maxLength: null,
		exactLength: null,
		typeName: ZodFirstPartyTypeKind.ZodArray,
		...processCreateParams(params)
	});
};
function deepPartialify(schema) {
	if (schema instanceof ZodObject) {
		const newShape = {};
		for (const key in schema.shape) {
			const fieldSchema = schema.shape[key];
			newShape[key] = ZodOptional.create(deepPartialify(fieldSchema));
		}
		return new ZodObject({
			...schema._def,
			shape: () => newShape
		});
	} else if (schema instanceof ZodArray) return new ZodArray({
		...schema._def,
		type: deepPartialify(schema.element)
	});
	else if (schema instanceof ZodOptional) return ZodOptional.create(deepPartialify(schema.unwrap()));
	else if (schema instanceof ZodNullable) return ZodNullable.create(deepPartialify(schema.unwrap()));
	else if (schema instanceof ZodTuple) return ZodTuple.create(schema.items.map((item) => deepPartialify(item)));
	else return schema;
}
var ZodObject = class ZodObject extends ZodType {
	constructor() {
		super(...arguments);
		this._cached = null;
		/**
		* @deprecated In most cases, this is no longer needed - unknown properties are now silently stripped.
		* If you want to pass through unknown properties, use `.passthrough()` instead.
		*/
		this.nonstrict = this.passthrough;
		/**
		* @deprecated Use `.extend` instead
		*  */
		this.augment = this.extend;
	}
	_getCached() {
		if (this._cached !== null) return this._cached;
		const shape = this._def.shape();
		const keys = util.objectKeys(shape);
		this._cached = {
			shape,
			keys
		};
		return this._cached;
	}
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.object) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const { status, ctx } = this._processInputParams(input);
		const { shape, keys: shapeKeys } = this._getCached();
		const extraKeys = [];
		if (!(this._def.catchall instanceof ZodNever && this._def.unknownKeys === "strip")) {
			for (const key in ctx.data) if (!shapeKeys.includes(key)) extraKeys.push(key);
		}
		const pairs = [];
		for (const key of shapeKeys) {
			const keyValidator = shape[key];
			const value = ctx.data[key];
			pairs.push({
				key: {
					status: "valid",
					value: key
				},
				value: keyValidator._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
				alwaysSet: key in ctx.data
			});
		}
		if (this._def.catchall instanceof ZodNever) {
			const unknownKeys = this._def.unknownKeys;
			if (unknownKeys === "passthrough") for (const key of extraKeys) pairs.push({
				key: {
					status: "valid",
					value: key
				},
				value: {
					status: "valid",
					value: ctx.data[key]
				}
			});
			else if (unknownKeys === "strict") {
				if (extraKeys.length > 0) {
					addIssueToContext(ctx, {
						code: ZodIssueCode.unrecognized_keys,
						keys: extraKeys
					});
					status.dirty();
				}
			} else if (unknownKeys === "strip") {} else throw new Error(`Internal ZodObject error: invalid unknownKeys value.`);
		} else {
			const catchall = this._def.catchall;
			for (const key of extraKeys) {
				const value = ctx.data[key];
				pairs.push({
					key: {
						status: "valid",
						value: key
					},
					value: catchall._parse(new ParseInputLazyPath(ctx, value, ctx.path, key)),
					alwaysSet: key in ctx.data
				});
			}
		}
		if (ctx.common.async) return Promise.resolve().then(async () => {
			const syncPairs = [];
			for (const pair of pairs) {
				const key = await pair.key;
				const value = await pair.value;
				syncPairs.push({
					key,
					value,
					alwaysSet: pair.alwaysSet
				});
			}
			return syncPairs;
		}).then((syncPairs) => {
			return ParseStatus.mergeObjectSync(status, syncPairs);
		});
		else return ParseStatus.mergeObjectSync(status, pairs);
	}
	get shape() {
		return this._def.shape();
	}
	strict(message) {
		errorUtil.errToObj;
		return new ZodObject({
			...this._def,
			unknownKeys: "strict",
			...message !== void 0 ? { errorMap: (issue, ctx) => {
				const defaultError = this._def.errorMap?.(issue, ctx).message ?? ctx.defaultError;
				if (issue.code === "unrecognized_keys") return { message: errorUtil.errToObj(message).message ?? defaultError };
				return { message: defaultError };
			} } : {}
		});
	}
	strip() {
		return new ZodObject({
			...this._def,
			unknownKeys: "strip"
		});
	}
	passthrough() {
		return new ZodObject({
			...this._def,
			unknownKeys: "passthrough"
		});
	}
	extend(augmentation) {
		return new ZodObject({
			...this._def,
			shape: () => ({
				...this._def.shape(),
				...augmentation
			})
		});
	}
	/**
	* Prior to zod@1.0.12 there was a bug in the
	* inferred type of merged objects. Please
	* upgrade if you are experiencing issues.
	*/
	merge(merging) {
		return new ZodObject({
			unknownKeys: merging._def.unknownKeys,
			catchall: merging._def.catchall,
			shape: () => ({
				...this._def.shape(),
				...merging._def.shape()
			}),
			typeName: ZodFirstPartyTypeKind.ZodObject
		});
	}
	setKey(key, schema) {
		return this.augment({ [key]: schema });
	}
	catchall(index) {
		return new ZodObject({
			...this._def,
			catchall: index
		});
	}
	pick(mask) {
		const shape = {};
		for (const key of util.objectKeys(mask)) if (mask[key] && this.shape[key]) shape[key] = this.shape[key];
		return new ZodObject({
			...this._def,
			shape: () => shape
		});
	}
	omit(mask) {
		const shape = {};
		for (const key of util.objectKeys(this.shape)) if (!mask[key]) shape[key] = this.shape[key];
		return new ZodObject({
			...this._def,
			shape: () => shape
		});
	}
	/**
	* @deprecated
	*/
	deepPartial() {
		return deepPartialify(this);
	}
	partial(mask) {
		const newShape = {};
		for (const key of util.objectKeys(this.shape)) {
			const fieldSchema = this.shape[key];
			if (mask && !mask[key]) newShape[key] = fieldSchema;
			else newShape[key] = fieldSchema.optional();
		}
		return new ZodObject({
			...this._def,
			shape: () => newShape
		});
	}
	required(mask) {
		const newShape = {};
		for (const key of util.objectKeys(this.shape)) if (mask && !mask[key]) newShape[key] = this.shape[key];
		else {
			let newField = this.shape[key];
			while (newField instanceof ZodOptional) newField = newField._def.innerType;
			newShape[key] = newField;
		}
		return new ZodObject({
			...this._def,
			shape: () => newShape
		});
	}
	keyof() {
		return createZodEnum(util.objectKeys(this.shape));
	}
};
ZodObject.create = (shape, params) => {
	return new ZodObject({
		shape: () => shape,
		unknownKeys: "strip",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
ZodObject.strictCreate = (shape, params) => {
	return new ZodObject({
		shape: () => shape,
		unknownKeys: "strict",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
ZodObject.lazycreate = (shape, params) => {
	return new ZodObject({
		shape,
		unknownKeys: "strip",
		catchall: ZodNever.create(),
		typeName: ZodFirstPartyTypeKind.ZodObject,
		...processCreateParams(params)
	});
};
var ZodUnion = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const options = this._def.options;
		function handleResults(results) {
			for (const result of results) if (result.result.status === "valid") return result.result;
			for (const result of results) if (result.result.status === "dirty") {
				ctx.common.issues.push(...result.ctx.common.issues);
				return result.result;
			}
			const unionErrors = results.map((result) => new ZodError(result.ctx.common.issues));
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union,
				unionErrors
			});
			return INVALID;
		}
		if (ctx.common.async) return Promise.all(options.map(async (option) => {
			const childCtx = {
				...ctx,
				common: {
					...ctx.common,
					issues: []
				},
				parent: null
			};
			return {
				result: await option._parseAsync({
					data: ctx.data,
					path: ctx.path,
					parent: childCtx
				}),
				ctx: childCtx
			};
		})).then(handleResults);
		else {
			let dirty = void 0;
			const issues = [];
			for (const option of options) {
				const childCtx = {
					...ctx,
					common: {
						...ctx.common,
						issues: []
					},
					parent: null
				};
				const result = option._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: childCtx
				});
				if (result.status === "valid") return result;
				else if (result.status === "dirty" && !dirty) dirty = {
					result,
					ctx: childCtx
				};
				if (childCtx.common.issues.length) issues.push(childCtx.common.issues);
			}
			if (dirty) {
				ctx.common.issues.push(...dirty.ctx.common.issues);
				return dirty.result;
			}
			const unionErrors = issues.map((issues) => new ZodError(issues));
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union,
				unionErrors
			});
			return INVALID;
		}
	}
	get options() {
		return this._def.options;
	}
};
ZodUnion.create = (types, params) => {
	return new ZodUnion({
		options: types,
		typeName: ZodFirstPartyTypeKind.ZodUnion,
		...processCreateParams(params)
	});
};
var getDiscriminator = (type) => {
	if (type instanceof ZodLazy) return getDiscriminator(type.schema);
	else if (type instanceof ZodEffects) return getDiscriminator(type.innerType());
	else if (type instanceof ZodLiteral) return [type.value];
	else if (type instanceof ZodEnum) return type.options;
	else if (type instanceof ZodNativeEnum) return util.objectValues(type.enum);
	else if (type instanceof ZodDefault) return getDiscriminator(type._def.innerType);
	else if (type instanceof ZodUndefined) return [void 0];
	else if (type instanceof ZodNull) return [null];
	else if (type instanceof ZodOptional) return [void 0, ...getDiscriminator(type.unwrap())];
	else if (type instanceof ZodNullable) return [null, ...getDiscriminator(type.unwrap())];
	else if (type instanceof ZodBranded) return getDiscriminator(type.unwrap());
	else if (type instanceof ZodReadonly) return getDiscriminator(type.unwrap());
	else if (type instanceof ZodCatch) return getDiscriminator(type._def.innerType);
	else return [];
};
var ZodDiscriminatedUnion = class ZodDiscriminatedUnion extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.object) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const discriminator = this.discriminator;
		const discriminatorValue = ctx.data[discriminator];
		const option = this.optionsMap.get(discriminatorValue);
		if (!option) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_union_discriminator,
				options: Array.from(this.optionsMap.keys()),
				path: [discriminator]
			});
			return INVALID;
		}
		if (ctx.common.async) return option._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
		else return option._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
	}
	get discriminator() {
		return this._def.discriminator;
	}
	get options() {
		return this._def.options;
	}
	get optionsMap() {
		return this._def.optionsMap;
	}
	/**
	* The constructor of the discriminated union schema. Its behaviour is very similar to that of the normal z.union() constructor.
	* However, it only allows a union of objects, all of which need to share a discriminator property. This property must
	* have a different value for each object in the union.
	* @param discriminator the name of the discriminator property
	* @param types an array of object schemas
	* @param params
	*/
	static create(discriminator, options, params) {
		const optionsMap = /* @__PURE__ */ new Map();
		for (const type of options) {
			const discriminatorValues = getDiscriminator(type.shape[discriminator]);
			if (!discriminatorValues.length) throw new Error(`A discriminator value for key \`${discriminator}\` could not be extracted from all schema options`);
			for (const value of discriminatorValues) {
				if (optionsMap.has(value)) throw new Error(`Discriminator property ${String(discriminator)} has duplicate value ${String(value)}`);
				optionsMap.set(value, type);
			}
		}
		return new ZodDiscriminatedUnion({
			typeName: ZodFirstPartyTypeKind.ZodDiscriminatedUnion,
			discriminator,
			options,
			optionsMap,
			...processCreateParams(params)
		});
	}
};
function mergeValues(a, b) {
	const aType = getParsedType(a);
	const bType = getParsedType(b);
	if (a === b) return {
		valid: true,
		data: a
	};
	else if (aType === ZodParsedType.object && bType === ZodParsedType.object) {
		const bKeys = util.objectKeys(b);
		const sharedKeys = util.objectKeys(a).filter((key) => bKeys.indexOf(key) !== -1);
		const newObj = {
			...a,
			...b
		};
		for (const key of sharedKeys) {
			const sharedValue = mergeValues(a[key], b[key]);
			if (!sharedValue.valid) return { valid: false };
			newObj[key] = sharedValue.data;
		}
		return {
			valid: true,
			data: newObj
		};
	} else if (aType === ZodParsedType.array && bType === ZodParsedType.array) {
		if (a.length !== b.length) return { valid: false };
		const newArray = [];
		for (let index = 0; index < a.length; index++) {
			const itemA = a[index];
			const itemB = b[index];
			const sharedValue = mergeValues(itemA, itemB);
			if (!sharedValue.valid) return { valid: false };
			newArray.push(sharedValue.data);
		}
		return {
			valid: true,
			data: newArray
		};
	} else if (aType === ZodParsedType.date && bType === ZodParsedType.date && +a === +b) return {
		valid: true,
		data: a
	};
	else return { valid: false };
}
var ZodIntersection = class extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		const handleParsed = (parsedLeft, parsedRight) => {
			if (isAborted(parsedLeft) || isAborted(parsedRight)) return INVALID;
			const merged = mergeValues(parsedLeft.value, parsedRight.value);
			if (!merged.valid) {
				addIssueToContext(ctx, { code: ZodIssueCode.invalid_intersection_types });
				return INVALID;
			}
			if (isDirty(parsedLeft) || isDirty(parsedRight)) status.dirty();
			return {
				status: status.value,
				value: merged.data
			};
		};
		if (ctx.common.async) return Promise.all([this._def.left._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}), this._def.right._parseAsync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		})]).then(([left, right]) => handleParsed(left, right));
		else return handleParsed(this._def.left._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}), this._def.right._parseSync({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		}));
	}
};
ZodIntersection.create = (left, right, params) => {
	return new ZodIntersection({
		left,
		right,
		typeName: ZodFirstPartyTypeKind.ZodIntersection,
		...processCreateParams(params)
	});
};
var ZodTuple = class ZodTuple extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.array) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.array,
				received: ctx.parsedType
			});
			return INVALID;
		}
		if (ctx.data.length < this._def.items.length) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.too_small,
				minimum: this._def.items.length,
				inclusive: true,
				exact: false,
				type: "array"
			});
			return INVALID;
		}
		if (!this._def.rest && ctx.data.length > this._def.items.length) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.too_big,
				maximum: this._def.items.length,
				inclusive: true,
				exact: false,
				type: "array"
			});
			status.dirty();
		}
		const items = [...ctx.data].map((item, itemIndex) => {
			const schema = this._def.items[itemIndex] || this._def.rest;
			if (!schema) return null;
			return schema._parse(new ParseInputLazyPath(ctx, item, ctx.path, itemIndex));
		}).filter((x) => !!x);
		if (ctx.common.async) return Promise.all(items).then((results) => {
			return ParseStatus.mergeArray(status, results);
		});
		else return ParseStatus.mergeArray(status, items);
	}
	get items() {
		return this._def.items;
	}
	rest(rest) {
		return new ZodTuple({
			...this._def,
			rest
		});
	}
};
ZodTuple.create = (schemas, params) => {
	if (!Array.isArray(schemas)) throw new Error("You must pass an array of schemas to z.tuple([ ... ])");
	return new ZodTuple({
		items: schemas,
		typeName: ZodFirstPartyTypeKind.ZodTuple,
		rest: null,
		...processCreateParams(params)
	});
};
var ZodRecord = class ZodRecord extends ZodType {
	get keySchema() {
		return this._def.keyType;
	}
	get valueSchema() {
		return this._def.valueType;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.object) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.object,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const pairs = [];
		const keyType = this._def.keyType;
		const valueType = this._def.valueType;
		for (const key in ctx.data) pairs.push({
			key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, key)),
			value: valueType._parse(new ParseInputLazyPath(ctx, ctx.data[key], ctx.path, key)),
			alwaysSet: key in ctx.data
		});
		if (ctx.common.async) return ParseStatus.mergeObjectAsync(status, pairs);
		else return ParseStatus.mergeObjectSync(status, pairs);
	}
	get element() {
		return this._def.valueType;
	}
	static create(first, second, third) {
		if (second instanceof ZodType) return new ZodRecord({
			keyType: first,
			valueType: second,
			typeName: ZodFirstPartyTypeKind.ZodRecord,
			...processCreateParams(third)
		});
		return new ZodRecord({
			keyType: ZodString.create(),
			valueType: first,
			typeName: ZodFirstPartyTypeKind.ZodRecord,
			...processCreateParams(second)
		});
	}
};
var ZodMap = class extends ZodType {
	get keySchema() {
		return this._def.keyType;
	}
	get valueSchema() {
		return this._def.valueType;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.map) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.map,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const keyType = this._def.keyType;
		const valueType = this._def.valueType;
		const pairs = [...ctx.data.entries()].map(([key, value], index) => {
			return {
				key: keyType._parse(new ParseInputLazyPath(ctx, key, ctx.path, [index, "key"])),
				value: valueType._parse(new ParseInputLazyPath(ctx, value, ctx.path, [index, "value"]))
			};
		});
		if (ctx.common.async) {
			const finalMap = /* @__PURE__ */ new Map();
			return Promise.resolve().then(async () => {
				for (const pair of pairs) {
					const key = await pair.key;
					const value = await pair.value;
					if (key.status === "aborted" || value.status === "aborted") return INVALID;
					if (key.status === "dirty" || value.status === "dirty") status.dirty();
					finalMap.set(key.value, value.value);
				}
				return {
					status: status.value,
					value: finalMap
				};
			});
		} else {
			const finalMap = /* @__PURE__ */ new Map();
			for (const pair of pairs) {
				const key = pair.key;
				const value = pair.value;
				if (key.status === "aborted" || value.status === "aborted") return INVALID;
				if (key.status === "dirty" || value.status === "dirty") status.dirty();
				finalMap.set(key.value, value.value);
			}
			return {
				status: status.value,
				value: finalMap
			};
		}
	}
};
ZodMap.create = (keyType, valueType, params) => {
	return new ZodMap({
		valueType,
		keyType,
		typeName: ZodFirstPartyTypeKind.ZodMap,
		...processCreateParams(params)
	});
};
var ZodSet = class ZodSet extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.set) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.set,
				received: ctx.parsedType
			});
			return INVALID;
		}
		const def = this._def;
		if (def.minSize !== null) {
			if (ctx.data.size < def.minSize.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_small,
					minimum: def.minSize.value,
					type: "set",
					inclusive: true,
					exact: false,
					message: def.minSize.message
				});
				status.dirty();
			}
		}
		if (def.maxSize !== null) {
			if (ctx.data.size > def.maxSize.value) {
				addIssueToContext(ctx, {
					code: ZodIssueCode.too_big,
					maximum: def.maxSize.value,
					type: "set",
					inclusive: true,
					exact: false,
					message: def.maxSize.message
				});
				status.dirty();
			}
		}
		const valueType = this._def.valueType;
		function finalizeSet(elements) {
			const parsedSet = /* @__PURE__ */ new Set();
			for (const element of elements) {
				if (element.status === "aborted") return INVALID;
				if (element.status === "dirty") status.dirty();
				parsedSet.add(element.value);
			}
			return {
				status: status.value,
				value: parsedSet
			};
		}
		const elements = [...ctx.data.values()].map((item, i) => valueType._parse(new ParseInputLazyPath(ctx, item, ctx.path, i)));
		if (ctx.common.async) return Promise.all(elements).then((elements) => finalizeSet(elements));
		else return finalizeSet(elements);
	}
	min(minSize, message) {
		return new ZodSet({
			...this._def,
			minSize: {
				value: minSize,
				message: errorUtil.toString(message)
			}
		});
	}
	max(maxSize, message) {
		return new ZodSet({
			...this._def,
			maxSize: {
				value: maxSize,
				message: errorUtil.toString(message)
			}
		});
	}
	size(size, message) {
		return this.min(size, message).max(size, message);
	}
	nonempty(message) {
		return this.min(1, message);
	}
};
ZodSet.create = (valueType, params) => {
	return new ZodSet({
		valueType,
		minSize: null,
		maxSize: null,
		typeName: ZodFirstPartyTypeKind.ZodSet,
		...processCreateParams(params)
	});
};
var ZodFunction = class ZodFunction extends ZodType {
	constructor() {
		super(...arguments);
		this.validate = this.implement;
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.function) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.function,
				received: ctx.parsedType
			});
			return INVALID;
		}
		function makeArgsIssue(args, error) {
			return makeIssue({
				data: args,
				path: ctx.path,
				errorMaps: [
					ctx.common.contextualErrorMap,
					ctx.schemaErrorMap,
					getErrorMap(),
					errorMap
				].filter((x) => !!x),
				issueData: {
					code: ZodIssueCode.invalid_arguments,
					argumentsError: error
				}
			});
		}
		function makeReturnsIssue(returns, error) {
			return makeIssue({
				data: returns,
				path: ctx.path,
				errorMaps: [
					ctx.common.contextualErrorMap,
					ctx.schemaErrorMap,
					getErrorMap(),
					errorMap
				].filter((x) => !!x),
				issueData: {
					code: ZodIssueCode.invalid_return_type,
					returnTypeError: error
				}
			});
		}
		const params = { errorMap: ctx.common.contextualErrorMap };
		const fn = ctx.data;
		if (this._def.returns instanceof ZodPromise) {
			const me = this;
			return OK(async function(...args) {
				const error = new ZodError([]);
				const parsedArgs = await me._def.args.parseAsync(args, params).catch((e) => {
					error.addIssue(makeArgsIssue(args, e));
					throw error;
				});
				const result = await Reflect.apply(fn, this, parsedArgs);
				return await me._def.returns._def.type.parseAsync(result, params).catch((e) => {
					error.addIssue(makeReturnsIssue(result, e));
					throw error;
				});
			});
		} else {
			const me = this;
			return OK(function(...args) {
				const parsedArgs = me._def.args.safeParse(args, params);
				if (!parsedArgs.success) throw new ZodError([makeArgsIssue(args, parsedArgs.error)]);
				const result = Reflect.apply(fn, this, parsedArgs.data);
				const parsedReturns = me._def.returns.safeParse(result, params);
				if (!parsedReturns.success) throw new ZodError([makeReturnsIssue(result, parsedReturns.error)]);
				return parsedReturns.data;
			});
		}
	}
	parameters() {
		return this._def.args;
	}
	returnType() {
		return this._def.returns;
	}
	args(...items) {
		return new ZodFunction({
			...this._def,
			args: ZodTuple.create(items).rest(ZodUnknown.create())
		});
	}
	returns(returnType) {
		return new ZodFunction({
			...this._def,
			returns: returnType
		});
	}
	implement(func) {
		return this.parse(func);
	}
	strictImplement(func) {
		return this.parse(func);
	}
	static create(args, returns, params) {
		return new ZodFunction({
			args: args ? args : ZodTuple.create([]).rest(ZodUnknown.create()),
			returns: returns || ZodUnknown.create(),
			typeName: ZodFirstPartyTypeKind.ZodFunction,
			...processCreateParams(params)
		});
	}
};
var ZodLazy = class extends ZodType {
	get schema() {
		return this._def.getter();
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		return this._def.getter()._parse({
			data: ctx.data,
			path: ctx.path,
			parent: ctx
		});
	}
};
ZodLazy.create = (getter, params) => {
	return new ZodLazy({
		getter,
		typeName: ZodFirstPartyTypeKind.ZodLazy,
		...processCreateParams(params)
	});
};
var ZodLiteral = class extends ZodType {
	_parse(input) {
		if (input.data !== this._def.value) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_literal,
				expected: this._def.value
			});
			return INVALID;
		}
		return {
			status: "valid",
			value: input.data
		};
	}
	get value() {
		return this._def.value;
	}
};
ZodLiteral.create = (value, params) => {
	return new ZodLiteral({
		value,
		typeName: ZodFirstPartyTypeKind.ZodLiteral,
		...processCreateParams(params)
	});
};
function createZodEnum(values, params) {
	return new ZodEnum({
		values,
		typeName: ZodFirstPartyTypeKind.ZodEnum,
		...processCreateParams(params)
	});
}
var ZodEnum = class ZodEnum extends ZodType {
	_parse(input) {
		if (typeof input.data !== "string") {
			const ctx = this._getOrReturnCtx(input);
			const expectedValues = this._def.values;
			addIssueToContext(ctx, {
				expected: util.joinValues(expectedValues),
				received: ctx.parsedType,
				code: ZodIssueCode.invalid_type
			});
			return INVALID;
		}
		if (!this._cache) this._cache = new Set(this._def.values);
		if (!this._cache.has(input.data)) {
			const ctx = this._getOrReturnCtx(input);
			const expectedValues = this._def.values;
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_enum_value,
				options: expectedValues
			});
			return INVALID;
		}
		return OK(input.data);
	}
	get options() {
		return this._def.values;
	}
	get enum() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	get Values() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	get Enum() {
		const enumValues = {};
		for (const val of this._def.values) enumValues[val] = val;
		return enumValues;
	}
	extract(values, newDef = this._def) {
		return ZodEnum.create(values, {
			...this._def,
			...newDef
		});
	}
	exclude(values, newDef = this._def) {
		return ZodEnum.create(this.options.filter((opt) => !values.includes(opt)), {
			...this._def,
			...newDef
		});
	}
};
ZodEnum.create = createZodEnum;
var ZodNativeEnum = class extends ZodType {
	_parse(input) {
		const nativeEnumValues = util.getValidEnumValues(this._def.values);
		const ctx = this._getOrReturnCtx(input);
		if (ctx.parsedType !== ZodParsedType.string && ctx.parsedType !== ZodParsedType.number) {
			const expectedValues = util.objectValues(nativeEnumValues);
			addIssueToContext(ctx, {
				expected: util.joinValues(expectedValues),
				received: ctx.parsedType,
				code: ZodIssueCode.invalid_type
			});
			return INVALID;
		}
		if (!this._cache) this._cache = new Set(util.getValidEnumValues(this._def.values));
		if (!this._cache.has(input.data)) {
			const expectedValues = util.objectValues(nativeEnumValues);
			addIssueToContext(ctx, {
				received: ctx.data,
				code: ZodIssueCode.invalid_enum_value,
				options: expectedValues
			});
			return INVALID;
		}
		return OK(input.data);
	}
	get enum() {
		return this._def.values;
	}
};
ZodNativeEnum.create = (values, params) => {
	return new ZodNativeEnum({
		values,
		typeName: ZodFirstPartyTypeKind.ZodNativeEnum,
		...processCreateParams(params)
	});
};
var ZodPromise = class extends ZodType {
	unwrap() {
		return this._def.type;
	}
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		if (ctx.parsedType !== ZodParsedType.promise && ctx.common.async === false) {
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.promise,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return OK((ctx.parsedType === ZodParsedType.promise ? ctx.data : Promise.resolve(ctx.data)).then((data) => {
			return this._def.type.parseAsync(data, {
				path: ctx.path,
				errorMap: ctx.common.contextualErrorMap
			});
		}));
	}
};
ZodPromise.create = (schema, params) => {
	return new ZodPromise({
		type: schema,
		typeName: ZodFirstPartyTypeKind.ZodPromise,
		...processCreateParams(params)
	});
};
var ZodEffects = class extends ZodType {
	innerType() {
		return this._def.schema;
	}
	sourceType() {
		return this._def.schema._def.typeName === ZodFirstPartyTypeKind.ZodEffects ? this._def.schema.sourceType() : this._def.schema;
	}
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		const effect = this._def.effect || null;
		const checkCtx = {
			addIssue: (arg) => {
				addIssueToContext(ctx, arg);
				if (arg.fatal) status.abort();
				else status.dirty();
			},
			get path() {
				return ctx.path;
			}
		};
		checkCtx.addIssue = checkCtx.addIssue.bind(checkCtx);
		if (effect.type === "preprocess") {
			const processed = effect.transform(ctx.data, checkCtx);
			if (ctx.common.async) return Promise.resolve(processed).then(async (processed) => {
				if (status.value === "aborted") return INVALID;
				const result = await this._def.schema._parseAsync({
					data: processed,
					path: ctx.path,
					parent: ctx
				});
				if (result.status === "aborted") return INVALID;
				if (result.status === "dirty") return DIRTY(result.value);
				if (status.value === "dirty") return DIRTY(result.value);
				return result;
			});
			else {
				if (status.value === "aborted") return INVALID;
				const result = this._def.schema._parseSync({
					data: processed,
					path: ctx.path,
					parent: ctx
				});
				if (result.status === "aborted") return INVALID;
				if (result.status === "dirty") return DIRTY(result.value);
				if (status.value === "dirty") return DIRTY(result.value);
				return result;
			}
		}
		if (effect.type === "refinement") {
			const executeRefinement = (acc) => {
				const result = effect.refinement(acc, checkCtx);
				if (ctx.common.async) return Promise.resolve(result);
				if (result instanceof Promise) throw new Error("Async refinement encountered during synchronous parse operation. Use .parseAsync instead.");
				return acc;
			};
			if (ctx.common.async === false) {
				const inner = this._def.schema._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (inner.status === "aborted") return INVALID;
				if (inner.status === "dirty") status.dirty();
				executeRefinement(inner.value);
				return {
					status: status.value,
					value: inner.value
				};
			} else return this._def.schema._parseAsync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			}).then((inner) => {
				if (inner.status === "aborted") return INVALID;
				if (inner.status === "dirty") status.dirty();
				return executeRefinement(inner.value).then(() => {
					return {
						status: status.value,
						value: inner.value
					};
				});
			});
		}
		if (effect.type === "transform") {
			if (ctx.common.async === false) {
				const base = this._def.schema._parseSync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (!isValid(base)) return INVALID;
				const result = effect.transform(base.value, checkCtx);
				if (result instanceof Promise) throw new Error(`Asynchronous transform encountered during synchronous parse operation. Use .parseAsync instead.`);
				return {
					status: status.value,
					value: result
				};
			} else return this._def.schema._parseAsync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			}).then((base) => {
				if (!isValid(base)) return INVALID;
				return Promise.resolve(effect.transform(base.value, checkCtx)).then((result) => ({
					status: status.value,
					value: result
				}));
			});
		}
		util.assertNever(effect);
	}
};
ZodEffects.create = (schema, effect, params) => {
	return new ZodEffects({
		schema,
		typeName: ZodFirstPartyTypeKind.ZodEffects,
		effect,
		...processCreateParams(params)
	});
};
ZodEffects.createWithPreprocess = (preprocess, schema, params) => {
	return new ZodEffects({
		schema,
		effect: {
			type: "preprocess",
			transform: preprocess
		},
		typeName: ZodFirstPartyTypeKind.ZodEffects,
		...processCreateParams(params)
	});
};
var ZodOptional = class extends ZodType {
	_parse(input) {
		if (this._getType(input) === ZodParsedType.undefined) return OK(void 0);
		return this._def.innerType._parse(input);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodOptional.create = (type, params) => {
	return new ZodOptional({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodOptional,
		...processCreateParams(params)
	});
};
var ZodNullable = class extends ZodType {
	_parse(input) {
		if (this._getType(input) === ZodParsedType.null) return OK(null);
		return this._def.innerType._parse(input);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodNullable.create = (type, params) => {
	return new ZodNullable({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodNullable,
		...processCreateParams(params)
	});
};
var ZodDefault = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		let data = ctx.data;
		if (ctx.parsedType === ZodParsedType.undefined) data = this._def.defaultValue();
		return this._def.innerType._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
	}
	removeDefault() {
		return this._def.innerType;
	}
};
ZodDefault.create = (type, params) => {
	return new ZodDefault({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodDefault,
		defaultValue: typeof params.default === "function" ? params.default : () => params.default,
		...processCreateParams(params)
	});
};
var ZodCatch = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const newCtx = {
			...ctx,
			common: {
				...ctx.common,
				issues: []
			}
		};
		const result = this._def.innerType._parse({
			data: newCtx.data,
			path: newCtx.path,
			parent: { ...newCtx }
		});
		if (isAsync(result)) return result.then((result) => {
			return {
				status: "valid",
				value: result.status === "valid" ? result.value : this._def.catchValue({
					get error() {
						return new ZodError(newCtx.common.issues);
					},
					input: newCtx.data
				})
			};
		});
		else return {
			status: "valid",
			value: result.status === "valid" ? result.value : this._def.catchValue({
				get error() {
					return new ZodError(newCtx.common.issues);
				},
				input: newCtx.data
			})
		};
	}
	removeCatch() {
		return this._def.innerType;
	}
};
ZodCatch.create = (type, params) => {
	return new ZodCatch({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodCatch,
		catchValue: typeof params.catch === "function" ? params.catch : () => params.catch,
		...processCreateParams(params)
	});
};
var ZodNaN = class extends ZodType {
	_parse(input) {
		if (this._getType(input) !== ZodParsedType.nan) {
			const ctx = this._getOrReturnCtx(input);
			addIssueToContext(ctx, {
				code: ZodIssueCode.invalid_type,
				expected: ZodParsedType.nan,
				received: ctx.parsedType
			});
			return INVALID;
		}
		return {
			status: "valid",
			value: input.data
		};
	}
};
ZodNaN.create = (params) => {
	return new ZodNaN({
		typeName: ZodFirstPartyTypeKind.ZodNaN,
		...processCreateParams(params)
	});
};
var ZodBranded = class extends ZodType {
	_parse(input) {
		const { ctx } = this._processInputParams(input);
		const data = ctx.data;
		return this._def.type._parse({
			data,
			path: ctx.path,
			parent: ctx
		});
	}
	unwrap() {
		return this._def.type;
	}
};
var ZodPipeline = class ZodPipeline extends ZodType {
	_parse(input) {
		const { status, ctx } = this._processInputParams(input);
		if (ctx.common.async) {
			const handleAsync = async () => {
				const inResult = await this._def.in._parseAsync({
					data: ctx.data,
					path: ctx.path,
					parent: ctx
				});
				if (inResult.status === "aborted") return INVALID;
				if (inResult.status === "dirty") {
					status.dirty();
					return DIRTY(inResult.value);
				} else return this._def.out._parseAsync({
					data: inResult.value,
					path: ctx.path,
					parent: ctx
				});
			};
			return handleAsync();
		} else {
			const inResult = this._def.in._parseSync({
				data: ctx.data,
				path: ctx.path,
				parent: ctx
			});
			if (inResult.status === "aborted") return INVALID;
			if (inResult.status === "dirty") {
				status.dirty();
				return {
					status: "dirty",
					value: inResult.value
				};
			} else return this._def.out._parseSync({
				data: inResult.value,
				path: ctx.path,
				parent: ctx
			});
		}
	}
	static create(a, b) {
		return new ZodPipeline({
			in: a,
			out: b,
			typeName: ZodFirstPartyTypeKind.ZodPipeline
		});
	}
};
var ZodReadonly = class extends ZodType {
	_parse(input) {
		const result = this._def.innerType._parse(input);
		const freeze = (data) => {
			if (isValid(data)) data.value = Object.freeze(data.value);
			return data;
		};
		return isAsync(result) ? result.then((data) => freeze(data)) : freeze(result);
	}
	unwrap() {
		return this._def.innerType;
	}
};
ZodReadonly.create = (type, params) => {
	return new ZodReadonly({
		innerType: type,
		typeName: ZodFirstPartyTypeKind.ZodReadonly,
		...processCreateParams(params)
	});
};
ZodObject.lazycreate;
var ZodFirstPartyTypeKind;
(function(ZodFirstPartyTypeKind) {
	ZodFirstPartyTypeKind["ZodString"] = "ZodString";
	ZodFirstPartyTypeKind["ZodNumber"] = "ZodNumber";
	ZodFirstPartyTypeKind["ZodNaN"] = "ZodNaN";
	ZodFirstPartyTypeKind["ZodBigInt"] = "ZodBigInt";
	ZodFirstPartyTypeKind["ZodBoolean"] = "ZodBoolean";
	ZodFirstPartyTypeKind["ZodDate"] = "ZodDate";
	ZodFirstPartyTypeKind["ZodSymbol"] = "ZodSymbol";
	ZodFirstPartyTypeKind["ZodUndefined"] = "ZodUndefined";
	ZodFirstPartyTypeKind["ZodNull"] = "ZodNull";
	ZodFirstPartyTypeKind["ZodAny"] = "ZodAny";
	ZodFirstPartyTypeKind["ZodUnknown"] = "ZodUnknown";
	ZodFirstPartyTypeKind["ZodNever"] = "ZodNever";
	ZodFirstPartyTypeKind["ZodVoid"] = "ZodVoid";
	ZodFirstPartyTypeKind["ZodArray"] = "ZodArray";
	ZodFirstPartyTypeKind["ZodObject"] = "ZodObject";
	ZodFirstPartyTypeKind["ZodUnion"] = "ZodUnion";
	ZodFirstPartyTypeKind["ZodDiscriminatedUnion"] = "ZodDiscriminatedUnion";
	ZodFirstPartyTypeKind["ZodIntersection"] = "ZodIntersection";
	ZodFirstPartyTypeKind["ZodTuple"] = "ZodTuple";
	ZodFirstPartyTypeKind["ZodRecord"] = "ZodRecord";
	ZodFirstPartyTypeKind["ZodMap"] = "ZodMap";
	ZodFirstPartyTypeKind["ZodSet"] = "ZodSet";
	ZodFirstPartyTypeKind["ZodFunction"] = "ZodFunction";
	ZodFirstPartyTypeKind["ZodLazy"] = "ZodLazy";
	ZodFirstPartyTypeKind["ZodLiteral"] = "ZodLiteral";
	ZodFirstPartyTypeKind["ZodEnum"] = "ZodEnum";
	ZodFirstPartyTypeKind["ZodEffects"] = "ZodEffects";
	ZodFirstPartyTypeKind["ZodNativeEnum"] = "ZodNativeEnum";
	ZodFirstPartyTypeKind["ZodOptional"] = "ZodOptional";
	ZodFirstPartyTypeKind["ZodNullable"] = "ZodNullable";
	ZodFirstPartyTypeKind["ZodDefault"] = "ZodDefault";
	ZodFirstPartyTypeKind["ZodCatch"] = "ZodCatch";
	ZodFirstPartyTypeKind["ZodPromise"] = "ZodPromise";
	ZodFirstPartyTypeKind["ZodBranded"] = "ZodBranded";
	ZodFirstPartyTypeKind["ZodPipeline"] = "ZodPipeline";
	ZodFirstPartyTypeKind["ZodReadonly"] = "ZodReadonly";
})(ZodFirstPartyTypeKind || (ZodFirstPartyTypeKind = {}));
var stringType = ZodString.create;
var numberType = ZodNumber.create;
ZodNaN.create;
ZodBigInt.create;
var booleanType = ZodBoolean.create;
ZodDate.create;
ZodSymbol.create;
ZodUndefined.create;
ZodNull.create;
ZodAny.create;
var unknownType = ZodUnknown.create;
ZodNever.create;
ZodVoid.create;
var arrayType = ZodArray.create;
var objectType = ZodObject.create;
ZodObject.strictCreate;
ZodUnion.create;
ZodDiscriminatedUnion.create;
ZodIntersection.create;
var tupleType = ZodTuple.create;
var recordType = ZodRecord.create;
ZodMap.create;
ZodSet.create;
ZodFunction.create;
ZodLazy.create;
var literalType = ZodLiteral.create;
var enumType = ZodEnum.create;
ZodNativeEnum.create;
ZodPromise.create;
ZodEffects.create;
ZodOptional.create;
ZodNullable.create;
ZodEffects.createWithPreprocess;
ZodPipeline.create;
//#endregion
//#region ../packages/schema/src/lib/schema/worldcraft-manifest-schema.ts
var mapPinSchema = objectType({
	id: stringType(),
	lat: numberType(),
	lng: numberType(),
	title: stringType(),
	category: stringType(),
	summary: stringType(),
	spoilerGuard: booleanType(),
	detailsMarkdown: stringType()
}).passthrough();
var mapDataSchema = objectType({
	id: stringType(),
	title: stringType(),
	imageUrl: stringType().optional(),
	bounds: tupleType([tupleType([numberType(), numberType()]), tupleType([numberType(), numberType()])]),
	pins: arrayType(mapPinSchema)
}).passthrough();
var locationDataSchema = objectType({
	id: stringType(),
	name: stringType(),
	description: stringType()
}).passthrough();
var calendarConfigSchema = objectType({
	id: stringType(),
	name: stringType(),
	daysInYear: numberType(),
	months: arrayType(objectType({
		name: stringType(),
		days: numberType()
	}).passthrough())
}).passthrough();
var timelineEventSchema = objectType({
	id: stringType(),
	year: numberType(),
	title: stringType(),
	description: stringType(),
	locationId: stringType().optional(),
	characterIds: arrayType(stringType()).optional()
}).passthrough();
var characterDataSchema = objectType({
	id: stringType(),
	name: stringType(),
	summary: stringType(),
	aliases: arrayType(stringType()).optional()
}).passthrough();
var factionDataSchema = objectType({
	id: stringType(),
	name: stringType(),
	summary: stringType()
}).passthrough();
var ruleDataSchema = objectType({
	id: stringType(),
	name: stringType(),
	description: stringType()
}).passthrough();
var plotDataSchema = objectType({
	id: stringType(),
	title: stringType(),
	description: stringType()
}).passthrough();
var foreshadowingNodeSchema = objectType({
	id: stringType(),
	description: stringType(),
	resolved: booleanType()
}).passthrough();
var foreshadowingEdgeSchema = objectType({
	id: stringType(),
	sourceId: stringType(),
	targetId: stringType(),
	relationType: stringType()
}).passthrough();
var povDataSchema = objectType({
	id: stringType(),
	characterId: stringType()
}).passthrough();
var epistemicStateSchema = objectType({
	id: stringType(),
	povId: stringType(),
	knownFacts: arrayType(stringType())
}).passthrough();
var resourceDataSchema = objectType({
	id: stringType(),
	name: stringType(),
	type: stringType(),
	quantity: numberType()
}).passthrough();
var unplacedEntitySchema = objectType({
	id: stringType(),
	type: stringType(),
	data: recordType(stringType(), unknownType())
}).passthrough();
objectType({
	version: literalType("2.0.0"),
	metadata: objectType({
		id: stringType(),
		title: stringType(),
		description: stringType(),
		author: stringType(),
		createdAt: numberType(),
		updatedAt: numberType()
	}).passthrough(),
	dimensions: objectType({
		spatial: objectType({
			defaultMapId: stringType().optional(),
			maps: arrayType(mapDataSchema),
			locations: arrayType(locationDataSchema)
		}).passthrough(),
		temporal: objectType({
			calendar: calendarConfigSchema,
			events: arrayType(timelineEventSchema)
		}).passthrough(),
		relational: objectType({
			characters: arrayType(characterDataSchema),
			factions: arrayType(factionDataSchema)
		}).passthrough(),
		logical: objectType({ rules: arrayType(ruleDataSchema) }).passthrough(),
		motivational: objectType({
			plots: arrayType(plotDataSchema),
			foreshadowingNodes: arrayType(foreshadowingNodeSchema),
			foreshadowingEdges: arrayType(foreshadowingEdgeSchema)
		}).passthrough(),
		cognitive: objectType({
			povs: arrayType(povDataSchema),
			epistemicStates: arrayType(epistemicStateSchema)
		}).passthrough(),
		logistics: objectType({ resources: arrayType(resourceDataSchema) }).passthrough()
	}).passthrough(),
	unplaced: objectType({ entities: arrayType(unplacedEntitySchema) }).passthrough()
}).passthrough();
//#endregion
//#region ../packages/schema/src/types/prh.ts
var PlotailorPrhRuleSchema = objectType({
	id: stringType().uuid(),
	expected: stringType(),
	patterns: arrayType(stringType()).min(1),
	scope: enumType([
		"dialogue",
		"narration",
		"ruby",
		"all"
	]).default("all"),
	action: enumType([
		"ignore",
		"replace",
		"suggest"
	]).default("suggest"),
	characterId: stringType().optional(),
	syntaxType: enumType([
		"vocative",
		"referential",
		"general"
	]).default("general"),
	description: stringType().optional()
});
//#endregion
//#region ../packages/schema/src/types/typo.ts
var TypoCandidateSchema = objectType({
	original: stringType(),
	candidate: stringType(),
	distance: numberType().max(1.42),
	isTransposition: booleanType(),
	layer: enumType([
		"physical",
		"context",
		"cadence"
	]).default("physical"),
	cadenceStatus: enumType([
		"typing-burst",
		"short-pause",
		"deep-pause"
	]).optional(),
	confidence: numberType().min(0).max(1)
});
objectType({
	entityId: stringType(),
	canonicalName: stringType(),
	manualScore: numberType().min(0),
	status: enumType([
		"active",
		"shelved",
		"restored",
		"purged"
	]),
	evacuationTimestamp: numberType(),
	evacuationContext: stringType(),
	provenanceBlockId: stringType().optional()
});
//#endregion
//#region src/core/editor/QwertyTypoDetector.ts
/**
* Standard QWERTY 2D Euclidean Grid Coordinates.
* Adjacent keys have distance 1.0, diagonal neighbors have sqrt(2) ≈ 1.414 <= 1.42.
*/
var QWERTY_COORDS = {
	"1": {
		x: 0,
		y: 0
	},
	"2": {
		x: 1,
		y: 0
	},
	"3": {
		x: 2,
		y: 0
	},
	"4": {
		x: 3,
		y: 0
	},
	"5": {
		x: 4,
		y: 0
	},
	"6": {
		x: 5,
		y: 0
	},
	"7": {
		x: 6,
		y: 0
	},
	"8": {
		x: 7,
		y: 0
	},
	"9": {
		x: 8,
		y: 0
	},
	"0": {
		x: 9,
		y: 0
	},
	"-": {
		x: 10,
		y: 0
	},
	"=": {
		x: 11,
		y: 0
	},
	"q": {
		x: 0,
		y: 1
	},
	"w": {
		x: 1,
		y: 1
	},
	"e": {
		x: 2,
		y: 1
	},
	"r": {
		x: 3,
		y: 1
	},
	"t": {
		x: 4,
		y: 1
	},
	"y": {
		x: 5,
		y: 1
	},
	"u": {
		x: 6,
		y: 1
	},
	"i": {
		x: 7,
		y: 1
	},
	"o": {
		x: 8,
		y: 1
	},
	"p": {
		x: 9,
		y: 1
	},
	"@": {
		x: 10,
		y: 1
	},
	"[": {
		x: 11,
		y: 1
	},
	"a": {
		x: 0,
		y: 2
	},
	"s": {
		x: 1,
		y: 2
	},
	"d": {
		x: 2,
		y: 2
	},
	"f": {
		x: 3,
		y: 2
	},
	"g": {
		x: 4,
		y: 2
	},
	"h": {
		x: 5,
		y: 2
	},
	"j": {
		x: 6,
		y: 2
	},
	"k": {
		x: 7,
		y: 2
	},
	"l": {
		x: 8,
		y: 2
	},
	";": {
		x: 9,
		y: 2
	},
	":": {
		x: 10,
		y: 2
	},
	"]": {
		x: 11,
		y: 2
	},
	"z": {
		x: 0,
		y: 3
	},
	"x": {
		x: 1,
		y: 3
	},
	"c": {
		x: 2,
		y: 3
	},
	"v": {
		x: 3,
		y: 3
	},
	"b": {
		x: 4,
		y: 3
	},
	"n": {
		x: 5,
		y: 3
	},
	"m": {
		x: 6,
		y: 3
	},
	",": {
		x: 7,
		y: 3
	},
	".": {
		x: 8,
		y: 3
	},
	"/": {
		x: 9,
		y: 3
	},
	"\\": {
		x: 10,
		y: 3
	}
};
var HIRAGANA_TO_ROMAJI = {
	あ: "a",
	い: "i",
	う: "u",
	え: "e",
	お: "o",
	か: "ka",
	き: "ki",
	く: "ku",
	け: "ke",
	こ: "ko",
	さ: "sa",
	し: "si",
	す: "su",
	せ: "se",
	そ: "so",
	た: "ta",
	ち: "ti",
	つ: "tu",
	て: "te",
	と: "to",
	な: "na",
	に: "ni",
	ぬ: "nu",
	ね: "ne",
	の: "no",
	は: "ha",
	ひ: "hi",
	ふ: "hu",
	へ: "he",
	ほ: "ho",
	ま: "ma",
	み: "mi",
	む: "mu",
	め: "me",
	も: "mo",
	や: "ya",
	ゆ: "yu",
	よ: "yo",
	ら: "ra",
	り: "ri",
	る: "ru",
	れ: "re",
	ろ: "ro",
	わ: "wa",
	を: "wo",
	ん: "nn",
	が: "ga",
	ぎ: "gi",
	ぐ: "gu",
	げ: "ge",
	ご: "go",
	ざ: "za",
	じ: "zi",
	ず: "zu",
	ぜ: "ze",
	ぞ: "zo",
	だ: "da",
	ぢ: "di",
	づ: "du",
	で: "de",
	ど: "do",
	ば: "ba",
	び: "bi",
	ぶ: "bu",
	べ: "be",
	ぼ: "bo",
	ぱ: "pa",
	ぴ: "pi",
	ぷ: "pu",
	ぺ: "pe",
	ぽ: "po",
	ぁ: "xa",
	ぃ: "xi",
	ぅ: "xu",
	ぇ: "xe",
	ぉ: "xo",
	っ: "xtu",
	ゃ: "xya",
	ゅ: "xyu",
	ょ: "xyo"
};
function getQwertyDistance(charA, charB) {
	const a = charA.toLowerCase();
	const b = charB.toLowerCase();
	if (a === b) return 0;
	const pA = QWERTY_COORDS[a];
	const pB = QWERTY_COORDS[b];
	if (!pA || !pB) return Infinity;
	const dx = pA.x - pB.x;
	const dy = pA.y - pB.y;
	return Math.round(Math.sqrt(dx * dx + dy * dy) * 1e3) / 1e3;
}
/**
* 20+ Canonical Literary & Japanese Typing Typo Patterns.
*/
var CANONICAL_PATTERNS = [
	{
		original: "くだしあ",
		candidate: "ください",
		distance: 1,
		isTransposition: true,
		confidence: .98
	},
	{
		original: "こんちには",
		candidate: "こんにちは",
		distance: 1,
		isTransposition: true,
		confidence: .98
	},
	{
		original: "ありがとございます",
		candidate: "ありがとうございます",
		distance: 1,
		isTransposition: false,
		confidence: .96
	},
	{
		original: "すまみせん",
		candidate: "すみません",
		distance: 1,
		isTransposition: true,
		confidence: .95
	},
	{
		original: "ｔお",
		candidate: "と",
		distance: 1,
		isTransposition: false,
		confidence: .99
	},
	{
		original: "ｋあ",
		candidate: "か",
		distance: 1,
		isTransposition: false,
		confidence: .99
	},
	{
		original: "ｓい",
		candidate: "し",
		distance: 1,
		isTransposition: false,
		confidence: .99
	},
	{
		original: "おあよう",
		candidate: "おはよう",
		distance: 1,
		isTransposition: false,
		confidence: .94
	},
	{
		original: "どうもあいがとう",
		candidate: "どうもありがとう",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "おつかれさまでｓ",
		candidate: "おつかれさまです",
		distance: 1,
		isTransposition: false,
		confidence: .98
	},
	{
		original: "おもいまｓ",
		candidate: "おもいます",
		distance: 1,
		isTransposition: false,
		confidence: .98
	},
	{
		original: "たせいつ",
		candidate: "たいせつ",
		distance: 1,
		isTransposition: true,
		confidence: .95
	},
	{
		original: "ぜたい",
		candidate: "ぜったい",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "やぱり",
		candidate: "やっぱり",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "ちょと",
		candidate: "ちょっと",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "びくり",
		candidate: "びっくり",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "しかり",
		candidate: "しっかり",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "かがえる",
		candidate: "かんがえる",
		distance: 1,
		isTransposition: false,
		confidence: .95
	},
	{
		original: "よろしおう",
		candidate: "よろしく",
		distance: 1,
		isTransposition: true,
		confidence: .92
	},
	{
		original: "kudasia",
		candidate: "kudasai",
		distance: 1,
		isTransposition: true,
		confidence: .99
	},
	{
		original: "konntiniha",
		candidate: "konnitiha",
		distance: 1,
		isTransposition: true,
		confidence: .99
	},
	{
		original: "siyou",
		candidate: "syou",
		distance: 1,
		isTransposition: false,
		confidence: .92
	},
	{
		original: "tyotto",
		candidate: "totto",
		distance: 1,
		isTransposition: false,
		confidence: .9
	},
	{
		original: "わけがにいで",
		candidate: "わけがないで",
		distance: 1,
		isTransposition: false,
		confidence: .96
	},
	{
		original: "わけがにい",
		candidate: "わけがない",
		distance: 1,
		isTransposition: false,
		confidence: .96
	}
];
var QwertyTypoDetector = class {
	maxPhysicalDistance;
	confidenceThreshold;
	patternMap = /* @__PURE__ */ new Map();
	constructor(options = {}) {
		this.maxPhysicalDistance = options.maxPhysicalDistance ?? 1.42;
		this.confidenceThreshold = options.confidenceThreshold ?? .5;
		for (const pattern of CANONICAL_PATTERNS) this.patternMap.set(pattern.original, pattern);
	}
	/**
	* Calculates the 2D Euclidean physical key distance D_phys on a standard QWERTY layout.
	* Returns 0 for identical characters, Infinity if key coordinates are not found.
	*/
	calculatePhysicalDistance(charA, charB) {
		const a = charA.toLowerCase();
		const b = charB.toLowerCase();
		if (a === b) return 0;
		if (QWERTY_COORDS[a] && QWERTY_COORDS[b]) return getQwertyDistance(a, b);
		const romA = HIRAGANA_TO_ROMAJI[a] ?? a;
		const romB = HIRAGANA_TO_ROMAJI[b] ?? b;
		if (romA === romB) return 0;
		if (romA.length === romB.length) {
			let diffA = "";
			let diffB = "";
			let diffCount = 0;
			for (let i = 0; i < romA.length; i++) if (romA[i] !== romB[i]) {
				diffCount++;
				diffA = romA[i];
				diffB = romB[i];
			}
			if (diffCount === 1 && QWERTY_COORDS[diffA] && QWERTY_COORDS[diffB]) return getQwertyDistance(diffA, diffB);
		}
		let minDist = Infinity;
		for (const cA of romA) for (const cB of romB) if (QWERTY_COORDS[cA] && QWERTY_COORDS[cB]) {
			const d = getQwertyDistance(cA, cB);
			if (d < minDist) minDist = d;
		}
		return minDist;
	}
	/**
	* Checks if two keys are physically adjacent (horizontal, vertical, or diagonal: D_phys <= 1.42).
	*/
	isPhysicallyAdjacent(charA, charB) {
		const dist = this.calculatePhysicalDistance(charA, charB);
		return dist > 0 && dist <= this.maxPhysicalDistance;
	}
	/**
	* Checks if candidate is an adjacent transposition or registered phonological transposition of original.
	*/
	checkTransposition(original, candidate) {
		if (!original || !candidate || original === candidate) return false;
		const pat = this.patternMap.get(original);
		if (pat && pat.candidate === candidate && pat.isTransposition) return true;
		if (original.length === candidate.length) {
			let diffA = -1;
			let diffB = -1;
			for (let i = 0; i < original.length; i++) if (original[i] !== candidate[i]) {
				if (diffA === -1) diffA = i;
				else if (diffB === -1) diffB = i;
				else {
					diffA = -2;
					break;
				}
			}
			if (diffA >= 0 && diffB === diffA + 1 && original[diffA] === candidate[diffB] && original[diffB] === candidate[diffA]) return true;
			for (let i = 0; i <= original.length - 4; i++) {
				const oBlock = original.slice(i, i + 4);
				const cBlock = candidate.slice(i, i + 4);
				if (oBlock.slice(0, 2) === cBlock.slice(2, 4) && oBlock.slice(2, 4) === cBlock.slice(0, 2) && original.slice(0, i) === candidate.slice(0, i) && original.slice(i + 4) === candidate.slice(i + 4)) return true;
			}
		}
		return false;
	}
	/**
	* Map CadenceState from TypingCadenceMachine to TypoCandidate cadenceStatus.
	*/
	mapCadenceState(state) {
		switch (state) {
			case "typing_burst": return "typing-burst";
			case "short_pause": return "short-pause";
			case "deep_pause": return "deep-pause";
			default: return;
		}
	}
	/**
	* Checks whether a candidate typo should be automatically repaired based on cadence.
	* - Typing Burst: Only confidence >= 0.95 (silent instant auto-repair)
	* - Short Pause: Confidence >= 0.70 (subtle underline mark)
	* - Deep Pause: Confidence >= 0.50 (full inspector presentation)
	*/
	shouldAutoRepair(candidate, cadenceStatus) {
		const status = cadenceStatus ?? candidate.cadenceStatus;
		if (status === "typing-burst") return candidate.confidence >= .95;
		if (status === "short-pause") return candidate.confidence >= .7;
		return candidate.confidence >= this.confidenceThreshold;
	}
	/**
	* Checks an individual word / token against physical slips, transposition, and canonical dictionary.
	*/
	checkWord(word, cadenceStatus) {
		if (!word || word.trim().length === 0) return null;
		const isolated = this.detectIsolatedConsonants(word);
		if (isolated.length > 0) {
			const candidateObj = {
				...isolated[0],
				layer: cadenceStatus ? "cadence" : "physical",
				cadenceStatus
			};
			return TypoCandidateSchema.parse(candidateObj);
		}
		const pattern = this.patternMap.get(word);
		if (pattern) {
			const candidateObj = {
				original: pattern.original,
				candidate: pattern.candidate,
				distance: Math.min(pattern.distance, this.maxPhysicalDistance),
				isTransposition: pattern.isTransposition,
				layer: cadenceStatus ? "cadence" : pattern.layer ?? "physical",
				cadenceStatus,
				confidence: pattern.confidence
			};
			return TypoCandidateSchema.parse(candidateObj);
		}
		for (const pat of this.patternMap.values()) if (word.length === pat.candidate.length && word !== pat.candidate) {
			let diffIndex = -1;
			let diffCount = 0;
			for (let i = 0; i < word.length; i++) if (word[i] !== pat.candidate[i]) {
				diffCount++;
				diffIndex = i;
			}
			if (diffCount === 1 && diffIndex !== -1) {
				const charA = word[diffIndex];
				const charB = pat.candidate[diffIndex];
				const dist = this.calculatePhysicalDistance(charA, charB);
				if (dist > 0 && dist <= this.maxPhysicalDistance) {
					const confidence = Math.max(.6, 1 - dist * .3);
					const candidateObj = {
						original: word,
						candidate: pat.candidate,
						distance: Math.min(dist, this.maxPhysicalDistance),
						isTransposition: false,
						layer: cadenceStatus ? "cadence" : "physical",
						cadenceStatus,
						confidence
					};
					return TypoCandidateSchema.parse(candidateObj);
				}
			}
		}
		for (const pat of this.patternMap.values()) if (this.checkTransposition(word, pat.candidate)) {
			const candidateObj = {
				original: word,
				candidate: pat.candidate,
				distance: 1,
				isTransposition: true,
				layer: cadenceStatus ? "cadence" : "physical",
				cadenceStatus,
				confidence: .9
			};
			return TypoCandidateSchema.parse(candidateObj);
		}
		return null;
	}
	/**
	* Detects isolated Latin consonant keystrokes embedded in Japanese text
	* (e.g. 「いkます」, 「そしt」, 「あrがとう」, 「なnだ」).
	*/
	detectIsolatedConsonants(text) {
		const results = [];
		if (!text) return results;
		const embeddedRegex = /([\p{Script=Hiragana}\p{Script=Han}])([b-df-hj-np-tv-z]{1,2})(?=([\p{Script=Hiragana}\p{Script=Han}]))/giu;
		let match;
		while ((match = embeddedRegex.exec(text)) !== null) {
			const full = match[1] + match[2] + match[3];
			const cleaned = match[1] + match[3];
			results.push({
				original: full,
				candidate: cleaned,
				distance: 1,
				isTransposition: false,
				layer: "physical",
				confidence: .98
			});
		}
		const trailingRegex = /([\p{Script=Hiragana}\p{Script=Han}]{2,})([b-df-hj-np-tv-z]{1,2})(?=[。、！？\s\n]|$)/giu;
		while ((match = trailingRegex.exec(text)) !== null) {
			const full = match[0];
			const cleaned = match[1];
			if (!results.some((r) => r.original === full)) results.push({
				original: full,
				candidate: cleaned,
				distance: 1,
				isTransposition: false,
				layer: "physical",
				confidence: .98
			});
		}
		return results;
	}
	/**
	* Scans a full text or sentence and returns detected typo candidates.
	*/
	detectTyposInText(text, cadenceStatus) {
		const results = [];
		if (!text) return results;
		for (const pattern of this.patternMap.values()) if (text.includes(pattern.original)) {
			const candidateObj = {
				original: pattern.original,
				candidate: pattern.candidate,
				distance: Math.min(pattern.distance, this.maxPhysicalDistance),
				isTransposition: pattern.isTransposition,
				layer: cadenceStatus ? "cadence" : pattern.layer ?? "physical",
				cadenceStatus,
				confidence: pattern.confidence
			};
			const parsed = TypoCandidateSchema.parse(candidateObj);
			if (cadenceStatus === "typing-burst") {
				if (parsed.confidence >= .95) results.push(parsed);
			} else if (cadenceStatus === "short-pause") {
				if (parsed.confidence >= .7) results.push(parsed);
			} else if (parsed.confidence >= this.confidenceThreshold) results.push(parsed);
		}
		const isolatedList = this.detectIsolatedConsonants(text);
		for (const iso of isolatedList) if (!results.some((r) => r.original === iso.original)) {
			const candidateObj = {
				...iso,
				layer: cadenceStatus ? "cadence" : "physical",
				cadenceStatus
			};
			const parsed = TypoCandidateSchema.parse(candidateObj);
			results.push(parsed);
		}
		return results;
	}
	/**
	* Dynamically register or override custom typo rules.
	*/
	registerCustomRule(original, candidate, options) {
		const isTransposition = options?.isTransposition ?? this.checkTransposition(original, candidate);
		const distance = options?.distance ?? 1;
		const confidence = options?.confidence ?? .9;
		const layer = options?.layer ?? "physical";
		this.patternMap.set(original, {
			original,
			candidate,
			distance: Math.min(distance, this.maxPhysicalDistance),
			isTransposition,
			confidence,
			layer
		});
	}
	/**
	* Detects 3+ consecutive identical character phonological anomalies (e.g. 「受け継がれれれし」「だだだだ」).
	* Excludes literary ellipses, symbols, and dialogue screams.
	*/
	detectPhonologicalRepetitions(text) {
		const results = [];
		if (!text) return results;
		const regex = /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Letter}])\1{2,}/gu;
		let match;
		while ((match = regex.exec(text)) !== null) {
			const matchText = match[0];
			const from = match.index;
			const to = from + matchText.length;
			results.push({
				original: matchText,
				from,
				to,
				char: match[1],
				count: matchText.length
			});
		}
		return results;
	}
};
//#endregion
//#region src/core/editor/PrhRuleEngine.ts
/**
* Extended Proofreading Rule (PRH) Engine with Literary Scoping & Character Consistency.
*/
var PrhRuleEngine = class PrhRuleEngine {
	rules = /* @__PURE__ */ new Map();
	constructor(initialRules = []) {
		for (const rule of initialRules) this.addRule(rule);
	}
	/**
	* Add or update a PRH rule with schema validation.
	*/
	addRule(rawRule) {
		const parsed = PlotailorPrhRuleSchema.safeParse(rawRule);
		if (parsed.success) {
			this.rules.set(parsed.data.id, parsed.data);
			return parsed.data;
		}
		const r = rawRule;
		const id = typeof r?.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(r.id) ? r.id : typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "00000000-0000-4000-8000-" + Math.random().toString(16).substring(2, 14).padEnd(12, "0");
		const scope = [
			"dialogue",
			"narration",
			"ruby",
			"all"
		].includes(r?.scope) ? r.scope : "all";
		const action = [
			"ignore",
			"replace",
			"suggest"
		].includes(r?.action) ? r.action : r?.action === "warn" ? "suggest" : "suggest";
		const syntaxType = [
			"vocative",
			"referential",
			"general"
		].includes(r?.syntaxType) ? r.syntaxType : "general";
		const normalized = {
			id,
			expected: String(r?.expected ?? ""),
			patterns: Array.isArray(r?.patterns) && r.patterns.length > 0 ? r.patterns.map(String) : [String(r?.expected ?? "")],
			scope,
			action,
			syntaxType,
			characterId: r?.characterId ? String(r.characterId) : void 0,
			description: r?.description ? String(r.description) : void 0
		};
		this.rules.set(normalized.id, normalized);
		return normalized;
	}
	archivedRules = /* @__PURE__ */ new Map();
	/**
	* Remove rule by UUID. If archive=true, moves to trash (archivedRules) for Undo restoration.
	*/
	removeRule(ruleId, archive = true) {
		const existing = this.rules.get(ruleId);
		if (!existing) return false;
		this.rules.delete(ruleId);
		if (archive) this.archivedRules.set(ruleId, existing);
		return true;
	}
	/**
	* Move rule directly to archive (trash).
	*/
	archiveRule(ruleId) {
		const rule = this.rules.get(ruleId);
		if (!rule) return null;
		this.rules.delete(ruleId);
		this.archivedRules.set(ruleId, rule);
		return rule;
	}
	/**
	* Restore archived rule back to active rules.
	*/
	restoreRule(ruleId) {
		const rule = this.archivedRules.get(ruleId);
		if (!rule) return null;
		this.archivedRules.delete(ruleId);
		this.rules.set(ruleId, rule);
		return rule;
	}
	/**
	* Get all archived (trashed) rules.
	*/
	getArchivedRules() {
		return Array.from(this.archivedRules.values());
	}
	/**
	* Permanently delete an archived rule from trash.
	*/
	purgeArchivedRule(ruleId) {
		return this.archivedRules.delete(ruleId);
	}
	/**
	* Empty trash.
	*/
	clearArchived() {
		this.archivedRules.clear();
	}
	getRules() {
		return Array.from(this.rules.values());
	}
	getRule(ruleId) {
		return this.rules.get(ruleId);
	}
	clear() {
		this.rules.clear();
		this.archivedRules.clear();
	}
	/**
	* Segments text into dialogue spans (inside 「」) and narration spans (outside 「」).
	*/
	static extractDialogueSpans(text) {
		const spans = [];
		const len = text.length;
		let inDialogue = false;
		let spanStart = 0;
		for (let i = 0; i < len; i++) {
			const char = text[i];
			if (char === "「" && !inDialogue) {
				if (i > spanStart) spans.push({
					from: spanStart,
					to: i,
					isDialogue: false
				});
				spanStart = i;
				inDialogue = true;
			} else if (char === "」" && inDialogue) {
				spans.push({
					from: spanStart,
					to: i + 1,
					isDialogue: true
				});
				spanStart = i + 1;
				inDialogue = false;
			}
		}
		if (spanStart < len) spans.push({
			from: spanStart,
			to: len,
			isDialogue: inDialogue
		});
		return spans;
	}
	/**
	* Scans text for rule violations according to scope (dialogue / narration / ruby / all / character).
	*/
	scan(text, activeCharacterId) {
		const results = [];
		if (!text || this.rules.size === 0) return results;
		const dialogueSpans = PrhRuleEngine.extractDialogueSpans(text);
		for (const rule of this.rules.values()) {
			if (rule.action === "ignore") continue;
			if (rule.characterId && activeCharacterId && rule.characterId !== activeCharacterId) continue;
			for (const pattern of rule.patterns) {
				if (!pattern) continue;
				let regex;
				try {
					if (pattern.startsWith("/") && pattern.endsWith("/")) regex = new RegExp(pattern.slice(1, -1), "g");
					else {
						const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
						regex = new RegExp(escaped, "g");
					}
				} catch {
					const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
					regex = new RegExp(escaped, "g");
				}
				let match;
				while ((match = regex.exec(text)) !== null) {
					const from = match.index;
					const to = from + match[0].length;
					const matchedText = match[0];
					if (matchedText === rule.expected) continue;
					if (rule.scope === "dialogue") {
						if (!dialogueSpans.some((s) => s.isDialogue && from >= s.from && to <= s.to)) continue;
					} else if (rule.scope === "narration") {
						if (dialogueSpans.some((s) => s.isDialogue && from >= s.from && to <= s.to)) continue;
					} else if (rule.scope === "ruby") {
						const rubyRegex = /[|｜]([^《]+)《([^》]+)》/g;
						let insideRuby = false;
						let rMatch;
						while ((rMatch = rubyRegex.exec(text)) !== null) if (from >= rMatch.index && to <= rMatch.index + rMatch[0].length) {
							insideRuby = true;
							break;
						}
						if (!insideRuby) continue;
					}
					results.push({
						ruleId: rule.id,
						expected: rule.expected,
						matchedText,
						from,
						to,
						action: rule.action,
						description: rule.description,
						characterId: rule.characterId
					});
				}
			}
		}
		results.sort((a, b) => a.from - b.from);
		return results;
	}
};
//#endregion
//#region src/infrastructure/analysis/KasaneWasmBridge.ts
var CognitiveFlags = /* @__PURE__ */ function(CognitiveFlags) {
	CognitiveFlags[CognitiveFlags["IS_INTENTIONAL_IRREGULARITY"] = 1] = "IS_INTENTIONAL_IRREGULARITY";
	CognitiveFlags[CognitiveFlags["IS_ORPHAN_CLAIM"] = 2] = "IS_ORPHAN_CLAIM";
	CognitiveFlags[CognitiveFlags["IS_OVERCONFIDENT_CLAIM"] = 4] = "IS_OVERCONFIDENT_CLAIM";
	CognitiveFlags[CognitiveFlags["IS_SYCOPHANTIC_SLOP"] = 8] = "IS_SYCOPHANTIC_SLOP";
	CognitiveFlags[CognitiveFlags["IS_TAUTOLOGICAL_WARRANT"] = 16] = "IS_TAUTOLOGICAL_WARRANT";
	CognitiveFlags[CognitiveFlags["HAS_METAPHORIC_JUMP"] = 32] = "HAS_METAPHORIC_JUMP";
	CognitiveFlags[CognitiveFlags["HAS_STAGNATION"] = 64] = "HAS_STAGNATION";
	CognitiveFlags[CognitiveFlags["HAS_MODALITY_LEAK"] = 128] = "HAS_MODALITY_LEAK";
	CognitiveFlags[CognitiveFlags["IN_DIALOGUE_SCOPE"] = 128] = "IN_DIALOGUE_SCOPE";
	CognitiveFlags[CognitiveFlags["BELNAP_TRUE"] = 512] = "BELNAP_TRUE";
	CognitiveFlags[CognitiveFlags["BELNAP_FALSE"] = 1024] = "BELNAP_FALSE";
	CognitiveFlags[CognitiveFlags["APORIA_RESOLVED"] = 2048] = "APORIA_RESOLVED";
	return CognitiveFlags;
}({});
({ ...CognitiveFlags });
//#endregion
//#region src/core/editor/CrossChapterLinkerEngine.ts
var CrossChapterLinkerEngine = class CrossChapterLinkerEngine {
	/**
	* Helper to normalize full-width numeric digits (０-９) to ASCII (0-9).
	*/
	static normalizeDigits(str) {
		return str.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 65248));
	}
	/**
	* Links and validates multiple chapters of a manuscript project.
	*/
	static linkProjectChapters(chapters) {
		const unresolvedHoles = [];
		const chronologyViolations = [];
		if (!chapters || chapters.length === 0) return {
			unresolvedHoles: [],
			chronologyViolations: [],
			totalViolations: 0,
			analyzedChapterCount: 0
		};
		const declaredHoles = /* @__PURE__ */ new Map();
		const verifiedHoles = /* @__PURE__ */ new Set();
		for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
			const chapter = chapters[cIdx];
			const lines = chapter.content.split("\n");
			for (let l = 0; l < lines.length; l++) {
				const lineText = lines[l];
				const unverifiedRegex = /\[UNVERIFIED(?::\s*([^\]]+))?\]|［＃未回収：([^］\n]+)］|［＃伏線：([^］\n]+)］|<!--\s*foreshadow:\s*([a-zA-Z0-9_-]+)\s*-->/g;
				let uMatch;
				while ((uMatch = unverifiedRegex.exec(lineText)) !== null) {
					const rawId = (uMatch[1] || uMatch[2] || uMatch[3] || uMatch[4] || `anon-ch${cIdx + 1}-line${l + 1}`).trim();
					const col = uMatch.index + 1;
					declaredHoles.set(rawId, {
						chapterId: chapter.id,
						chapterTitle: chapter.title,
						chapterIndex: cIdx,
						line: l + 1,
						col,
						rawId
					});
				}
				const verifiedRegex = /\[VERIFIED(?::\s*([^\]]+))?\]|［＃回収：([^］\n]+)］|［＃伏線回収：([^］\n]+)］|<!--\s*resolve:\s*([a-zA-Z0-9_-]+)\s*-->/g;
				let vMatch;
				while ((vMatch = verifiedRegex.exec(lineText)) !== null) {
					const rawId = (vMatch[1] || vMatch[2] || vMatch[3] || vMatch[4] || "").trim();
					if (rawId) verifiedHoles.add(rawId);
					else for (const key of declaredHoles.keys()) if (key.startsWith("anon-")) verifiedHoles.add(key);
				}
			}
		}
		for (const [id, decl] of declaredHoles.entries()) if (!verifiedHoles.has(id)) unresolvedHoles.push({
			type: "UNRESOLVED_HOLE",
			holeId: decl.rawId,
			declaredChapterId: decl.chapterId,
			declaredChapterTitle: decl.chapterTitle,
			line: decl.line,
			col: decl.col,
			message: `未回収の伏線・未検証ホール「${decl.rawId}」が「${decl.chapterTitle}」で宣言された後、後続章で解決されていません。`,
			severity: "warning"
		});
		const entityMentions = /* @__PURE__ */ new Map();
		for (let cIdx = 0; cIdx < chapters.length; cIdx++) {
			const chapter = chapters[cIdx];
			const lines = chapter.content.split("\n");
			for (let l = 0; l < lines.length; l++) {
				const lineText = lines[l];
				const normalized = CrossChapterLinkerEngine.normalizeDigits(lineText);
				const deathRegex = /([一-龠ぁ-んァ-ヶA-Za-z0-9ー々〆]+?)(?:は|が)\s*([0-9]+)\s*歳で(?:没した|死亡した|亡くなった|息を引き取った)|([一-龠ぁ-んァ-ヶA-Za-z0-9ー々〆]+?)(?:は|が|の|[（(])\s*(?:享年|没年)\s*([0-9]+)\s*歳?/g;
				let dMatch;
				while ((dMatch = deathRegex.exec(normalized)) !== null) {
					const name = (dMatch[1] || dMatch[3]).trim();
					const age = parseInt(dMatch[2] || dMatch[4], 10);
					if (name && !isNaN(age)) {
						const list = entityMentions.get(name) || [];
						list.push({
							chapterId: chapter.id,
							chapterTitle: chapter.title,
							chapterIndex: cIdx,
							line: l + 1,
							age,
							isDeceased: true,
							snippet: lineText.trim()
						});
						entityMentions.set(name, list);
					}
				}
				const yearAgeRegex = /([0-9]{3,4})年(?:[0-9]{1,2}月)?(?:[、,\s]*)([一-龠ぁ-んァ-ヶA-Za-z0-9ー々〆]+?)(?:は|が)\s*([0-9]+)\s*歳/g;
				let yaMatch;
				while ((yaMatch = yearAgeRegex.exec(normalized)) !== null) {
					const year = parseInt(yaMatch[1], 10);
					const name = yaMatch[2].trim();
					const age = parseInt(yaMatch[3], 10);
					if (name && !isNaN(year) && !isNaN(age)) {
						const list = entityMentions.get(name) || [];
						list.push({
							chapterId: chapter.id,
							chapterTitle: chapter.title,
							chapterIndex: cIdx,
							line: l + 1,
							age,
							year,
							snippet: lineText.trim()
						});
						entityMentions.set(name, list);
					}
				}
				const generalAgeRegex = /([一-龠ぁ-んァ-ヶA-Za-z0-9ー々〆]+?)(?:は|が)\s*([0-9]+)\s*歳(?:になった|だった|である|になり|を迎えた)|([一-龠ぁ-んァ-ヶA-Za-z0-9ー々〆]+?)[（(]([0-9]+)歳[）)]/g;
				let gMatch;
				while ((gMatch = generalAgeRegex.exec(normalized)) !== null) {
					const name = (gMatch[1] || gMatch[3]).trim();
					const age = parseInt(gMatch[2] || gMatch[4], 10);
					if (name && !isNaN(age)) {
						const list = entityMentions.get(name) || [];
						if (!list.some((m) => m.chapterId === chapter.id && m.line === l + 1 && m.age === age)) {
							list.push({
								chapterId: chapter.id,
								chapterTitle: chapter.title,
								chapterIndex: cIdx,
								line: l + 1,
								age,
								snippet: lineText.trim()
							});
							entityMentions.set(name, list);
						}
					}
				}
			}
		}
		for (const [name, mentions] of entityMentions.entries()) {
			const deathMention = mentions.find((m) => m.isDeceased);
			if (deathMention) {
				for (const m of mentions) if (!m.isDeceased && m.chapterIndex > deathMention.chapterIndex && m.age > deathMention.age) chronologyViolations.push({
					type: "CHRONOLOGY_INCONSISTENCY",
					entityName: name,
					subType: "POST_MORTEM_AGING",
					chapterA: {
						id: deathMention.chapterId,
						title: deathMention.chapterTitle,
						line: deathMention.line,
						age: deathMention.age,
						snippet: deathMention.snippet
					},
					chapterB: {
						id: m.chapterId,
						title: m.chapterTitle,
						line: m.line,
						age: m.age,
						snippet: m.snippet
					},
					message: `人物「${name}」は「${deathMention.chapterTitle}」で享年${deathMention.age}歳として没していますが、後続の「${m.chapterTitle}」で${m.age}歳として生存・加齢しています。`,
					severity: "error"
				});
			}
			const datedMentions = mentions.filter((m) => m.year !== void 0);
			for (let i = 0; i < datedMentions.length; i++) for (let j = i + 1; j < datedMentions.length; j++) {
				const mA = datedMentions[i];
				const mB = datedMentions[j];
				const birthYearA = mA.year - mA.age;
				const birthYearB = mB.year - mB.age;
				if (Math.abs(birthYearA - birthYearB) > 1) chronologyViolations.push({
					type: "CHRONOLOGY_INCONSISTENCY",
					entityName: name,
					subType: "BIRTH_YEAR_MISMATCH",
					chapterA: {
						id: mA.chapterId,
						title: mA.chapterTitle,
						line: mA.line,
						year: mA.year,
						age: mA.age,
						snippet: mA.snippet
					},
					chapterB: {
						id: mB.chapterId,
						title: mB.chapterTitle,
						line: mB.line,
						year: mB.year,
						age: mB.age,
						snippet: mB.snippet
					},
					message: `人物「${name}」の年代計算に矛盾があります: 「${mA.chapterTitle}」では${mA.year}年に${mA.age}歳（生年約${birthYearA}年）ですが、「${mB.chapterTitle}」では${mB.year}年に${mB.age}歳（生年約${birthYearB}年）とされています。`,
					severity: "error"
				});
			}
			for (let i = 0; i < mentions.length; i++) for (let j = i + 1; j < mentions.length; j++) {
				const mA = mentions[i];
				const mB = mentions[j];
				if (mB.chapterIndex > mA.chapterIndex && mB.age < mA.age && mA.year === void 0 && mB.year === void 0) {
					if (!(mB.snippet.includes("回想") || mB.snippet.includes("過去") || mB.snippet.includes("当時"))) chronologyViolations.push({
						type: "CHRONOLOGY_INCONSISTENCY",
						entityName: name,
						subType: "CHRONOLOGICAL_REGRESSION",
						chapterA: {
							id: mA.chapterId,
							title: mA.chapterTitle,
							line: mA.line,
							age: mA.age,
							snippet: mA.snippet
						},
						chapterB: {
							id: mB.chapterId,
							title: mB.chapterTitle,
							line: mB.line,
							age: mB.age,
							snippet: mB.snippet
						},
						message: `人物「${name}」の年齢が時系列順序に逆行しています: 「${mA.chapterTitle}」では${mA.age}歳ですが、後続の「${mB.chapterTitle}」で${mB.age}歳に若返っています。`,
						severity: "error"
					});
				}
			}
		}
		return {
			unresolvedHoles,
			chronologyViolations,
			totalViolations: unresolvedHoles.length + chronologyViolations.length,
			analyzedChapterCount: chapters.length
		};
	}
};
//#endregion
//#region src/core/editor/NarrativeLinterEngine.ts
var NarrativeLinterEngine = class NarrativeLinterEngine {
	zpResolver;
	demonstrativeDetector = new DemonstrativeOveruseDetector();
	passiveDetector = new PassiveVoiceDetector();
	sensoryScorer = new SensoryLexiconScorer();
	particleRepetitionEngine = new ParticleRepetitionLinterEngine();
	hirakuEngine = new KanjiHirakuDictionaryEngine();
	ellipsisLinter = new EllipsisDashLinterEngine();
	bracketChecker = new BracketPairChecker();
	typoDetector = new QwertyTypoDetector();
	prhEngine = new PrhRuleEngine();
	constructor(customResolver) {
		this.zpResolver = customResolver ?? new ZeroPronounResolver();
	}
	getParticleRepetitionEngine() {
		return this.particleRepetitionEngine;
	}
	getHirakuEngine() {
		return this.hirakuEngine;
	}
	getEllipsisLinter() {
		return this.ellipsisLinter;
	}
	getBracketChecker() {
		return this.bracketChecker;
	}
	getTypoDetector() {
		return this.typoDetector;
	}
	getPrhEngine() {
		return this.prhEngine;
	}
	currentCadenceStatus;
	genreProfile = "literary";
	setCadenceStatus(status) {
		this.currentCadenceStatus = status;
	}
	getCadenceStatus() {
		return this.currentCadenceStatus;
	}
	getGenreProfile() {
		return this.genreProfile;
	}
	setGenreProfile(profile) {
		this.genreProfile = profile;
	}
	/**
	* Identifies character offset ranges that belong to markdown/fullwidth blockquotes (> or ＞)
	* or double-bracket letter quotes (『...』) where internal POV reflections should be exempt.
	*/
	static getQuoteAndLetterRanges(text) {
		const ranges = [];
		if (!text) return ranges;
		let lineStart = 0;
		const lines = text.split("\n");
		for (let l = 0; l < lines.length; l++) {
			const line = lines[l];
			const lineEnd = lineStart + line.length;
			const trimmed = line.trimStart();
			if (trimmed.startsWith(">") || trimmed.startsWith("＞")) ranges.push({
				from: lineStart,
				to: lineEnd
			});
			lineStart = lineEnd + 1;
		}
		let searchIdx = 0;
		while ((searchIdx = text.indexOf("『", searchIdx)) !== -1) {
			const closeIdx = text.indexOf("』", searchIdx + 1);
			if (closeIdx !== -1) {
				ranges.push({
					from: searchIdx,
					to: closeIdx + 1
				});
				searchIdx = closeIdx + 1;
			} else break;
		}
		return ranges;
	}
	/**
	* Helper to convert character offset to 1-indexed line and column.
	*/
	static offsetToLineCol(text, offset) {
		const clamped = Math.max(0, Math.min(offset, text.length));
		const lines = text.slice(0, clamped).split("\n");
		return {
			line: lines.length,
			col: lines[lines.length - 1].length + 1
		};
	}
	/**
	* Extracts a contextual sentence or surrounding snippet for diagnostics display.
	*/
	static extractContextSnippet(text, from, to, maxRadius = 32) {
		if (!text) return "";
		let start = Math.max(0, from - maxRadius);
		const prevNewline = text.lastIndexOf("\n", from);
		if (prevNewline !== -1 && prevNewline >= start) start = prevNewline + 1;
		else {
			const prevSentenceEnd = Math.max(text.lastIndexOf("。", from), text.lastIndexOf("！", from), text.lastIndexOf("？", from));
			if (prevSentenceEnd !== -1 && prevSentenceEnd >= start) start = prevSentenceEnd + 1;
		}
		let end = Math.min(text.length, to + maxRadius);
		const nextNewline = text.indexOf("\n", to);
		if (nextNewline !== -1 && nextNewline < end) end = nextNewline;
		else {
			const periods = [
				"。",
				"！",
				"？"
			].map((p) => text.indexOf(p, to)).filter((idx) => idx !== -1);
			if (periods.length > 0) {
				const nextPeriod = Math.min(...periods);
				if (nextPeriod + 1 <= end) end = nextPeriod + 1;
			}
		}
		let snippet = text.slice(start, end).trim();
		if (start > 0 && !text.slice(0, start).endsWith("\n") && !text.slice(0, start).endsWith("。")) snippet = "…" + snippet;
		if (end < text.length && !text.slice(end).startsWith("\n") && !text.slice(0, end).endsWith("。")) snippet = snippet + "…";
		return snippet;
	}
	/**
	* Masks Aozora Bunko and Markdown markup (preserving exact character offsets)
	* so syntactic analyzers (particles, zero-pronouns, style linter) process pure literary text.
	*/
	static maskMarkupForSyntax(text) {
		let masked = text;
		masked = masked.replace(/(<{4,}|＜{4,})([^\n<>《》＜＞]+?)(>{4,}|＞{4,})/g, (_m, open, content, close) => {
			return " ".repeat(open.length) + content + " ".repeat(close.length);
		});
		masked = masked.replace(/《《([^》\n]+?)》》/g, (_m, content) => {
			return "  " + content + "  ";
		});
		masked = masked.replace(/[［\[]＃「[^」\n]+?」に傍点[］\]]/g, (match) => {
			return " ".repeat(match.length);
		});
		masked = masked.replace(/([［\[]＃傍点[］\]])([^\n［］\[\]]+?)([［\[]＃傍点終わり[］\]])/g, (_m, open, content, close) => {
			return " ".repeat(open.length) + content + " ".repeat(close.length);
		});
		masked = masked.replace(/(\*\*)([^*\n]+?)(\*\*)/g, (_m, open, content, close) => {
			return " ".repeat(open.length) + content + " ".repeat(close.length);
		});
		masked = masked.replace(/([｜|])([^\n｜|《》<>＜＞]+?)(?:《|<<|＜＜)([^\n《》<>＜＞]+?)(?:》|>>|＞＞)/g, (match, pipe, base) => {
			return " ".repeat(pipe.length) + base + " ".repeat(match.length - pipe.length - base.length);
		});
		masked = masked.replace(/([一-龠々〆ヵヶ\u3400-\u4dbf\uf900-\ufaff\u30a0-\u30ffA-Za-z0-9]+)(?:《|<<|＜＜)([^\n《》<>＜＞]+?)(?:》|>>|＞＞)/g, (match, base) => {
			return base + " ".repeat(match.length - base.length);
		});
		return masked;
	}
	/**
	* Execute full syntactic and zero-pronoun resolution analysis.
	*/
	analyzeDocument(text, options) {
		if (!text || text.trim().length === 0) return {
			syntacticItems: [],
			zeroPronounItems: [],
			syntacticScore: 100,
			totalWarnings: 0
		};
		const targetText = text;
		const window = options?.slidingWindow;
		const syntaxCleanText = NarrativeLinterEngine.maskMarkupForSyntax(targetText);
		const kasaneBlock = options?.kasaneTelemetry ? "kasane" in options.kasaneTelemetry && options.kasaneTelemetry.kasane ? options.kasaneTelemetry.kasane : options.kasaneTelemetry : void 0;
		const rawSyntacticDiags = SyntacticLinterRules.analyze(syntaxCleanText, {
			...options?.linterOptions,
			kasaneTelemetry: kasaneBlock
		});
		const syntacticItems = [];
		for (let i = 0; i < rawSyntacticDiags.length; i++) {
			const diag = rawSyntacticDiags[i];
			if (window) {
				if (diag.to < window.from || diag.from > window.to) continue;
			}
			const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, diag.from);
			let ruleType = "syntactic";
			if (diag.source?.includes("double-negation")) ruleType = "double-negation";
			else if (diag.source?.includes("particle-repetition")) ruleType = "particle-repetition";
			else if (diag.source?.includes("consecutive-passive")) ruleType = "consecutive-passive";
			else if (diag.source?.includes("subject-predicate-mismatch")) ruleType = "subject-predicate-mismatch";
			if (ruleType === "particle-repetition") {
				if (syntacticItems.some((item) => item.ruleType === ruleType && item.line === line)) continue;
			}
			const previewText = targetText.slice(diag.from, diag.to);
			const snippet = NarrativeLinterEngine.extractContextSnippet(targetText, diag.from, diag.to);
			syntacticItems.push({
				id: `syn-${i}-${diag.from}`,
				from: diag.from,
				to: diag.to,
				line,
				col,
				severity: diag.severity === "error" ? "error" : diag.severity === "info" ? "info" : "warning",
				ruleType,
				message: diag.message,
				source: diag.source ?? "narrative-nano",
				previewText,
				snippet,
				isIntentionalIrregularity: diag.isIntentionalIrregularity
			});
		}
		const punctRegex = /([、。，．]){2,}/g;
		let punctMatch;
		while ((punctMatch = punctRegex.exec(targetText)) !== null) {
			const from = punctMatch.index;
			const to = from + punctMatch[0].length;
			if (window && (to < window.from || from > window.to)) continue;
			const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, from);
			syntacticItems.push({
				id: `syn-punct-${from}`,
				from,
				to,
				line,
				col,
				severity: "error",
				ruleType: "consecutive-punctuation",
				message: `句読点の連続「${punctMatch[0]}」は読者のリズムを阻害します。`,
				source: "narrative-linter",
				previewText: punctMatch[0],
				snippet: NarrativeLinterEngine.extractContextSnippet(targetText, from, to)
			});
		}
		const charRepeatRegex = /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Letter}])\1{2,}/gu;
		let charMatch;
		while ((charMatch = charRepeatRegex.exec(syntaxCleanText)) !== null) {
			const matchText = charMatch[0];
			const from = charMatch.index;
			const to = from + matchText.length;
			if (window && (to < window.from || from > window.to)) continue;
			const beforeSnippet = syntaxCleanText.slice(Math.max(0, from - 10), from);
			const afterSnippet = syntaxCleanText.slice(to, Math.min(syntaxCleanText.length, to + 10));
			const inDialogue = beforeSnippet.includes("「") && !beforeSnippet.includes("」");
			const isExclamationChar = /^[あいうえおぁぃぅぇぉアイウエオァィゥェォわ]$/.test(charMatch[1]);
			if (inDialogue && isExclamationChar && /[！!？?]/.test(afterSnippet)) continue;
			const prevChar = from > 0 ? syntaxCleanText[from - 1] : "";
			if (matchText === "こここ" && prevChar === "そ") continue;
			const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, from);
			syntacticItems.push({
				id: `syn-repeat-${from}`,
				from,
				to,
				line,
				col,
				severity: "error",
				ruleType: "char-repetition",
				message: `同一文字の3回以上異常連続「${matchText.slice(0, 8)}」が検出されました。タイポまたはキーボード連打を確認してください。`,
				source: "narrative-linter",
				previewText: matchText,
				snippet: NarrativeLinterEngine.extractContextSnippet(targetText, from, to)
			});
		}
		try {
			const demoDiags = this.demonstrativeDetector.detect(syntaxCleanText);
			for (const d of demoDiags) {
				if (window && (d.to < window.from || d.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, d.from);
				syntacticItems.push({
					id: `syn-demo-${d.from}`,
					from: d.from,
					to: d.to,
					line,
					col,
					severity: d.severity,
					ruleType: "demonstrative-overuse",
					message: d.message,
					source: "demonstrative-detector",
					previewText: d.demonstrative,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, d.from, d.to)
				});
			}
		} catch {}
		try {
			const passiveDiags = this.passiveDetector.detect(syntaxCleanText);
			for (const p of passiveDiags) {
				if (window && (p.to < window.from || p.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, p.from);
				if (syntacticItems.some((item) => (item.ruleType === "consecutive-passive" || item.ruleType === "passive-voice") && item.line === line)) continue;
				syntacticItems.push({
					id: `syn-passive-${p.from}`,
					from: p.from,
					to: p.to,
					line,
					col,
					severity: p.severity,
					ruleType: "passive-voice",
					message: p.message,
					source: "passive-detector",
					previewText: p.matches[0]?.text,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, p.from, p.to)
				});
			}
		} catch {}
		try {
			const particleDiags = this.particleRepetitionEngine.lint(syntaxCleanText);
			for (const p of particleDiags) {
				if (window && (p.to < window.from || p.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, p.from);
				if (!syntacticItems.some((item) => item.ruleType === "particle-repetition" && item.line === line && item.previewText === p.particle)) syntacticItems.push({
					id: `syn-particle-${p.from}`,
					from: p.from,
					to: p.to,
					line,
					col,
					severity: p.severity,
					ruleType: "particle-repetition",
					message: p.message,
					source: "particle-repetition-detector",
					previewText: p.particle,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, p.from, p.to)
				});
			}
		} catch {}
		try {
			const hirakuDiags = this.hirakuEngine.lint(syntaxCleanText);
			for (const h of hirakuDiags) {
				if (window && (h.to < window.from || h.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, h.from);
				syntacticItems.push({
					id: `syn-hiraku-${h.from}`,
					from: h.from,
					to: h.to,
					line,
					col,
					severity: h.severity,
					tier: 1,
					ruleType: "kanji-hiraku",
					message: h.message,
					source: "kanji-hiraku-dictionary",
					previewText: h.kanji,
					replacementText: h.hiragana,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, h.from, h.to)
				});
			}
		} catch {}
		try {
			const ellipsisDiags = this.ellipsisLinter.lint(targetText);
			for (const ed of ellipsisDiags) {
				if (window && (ed.to < window.from || ed.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, ed.from);
				syntacticItems.push({
					id: `syn-ellipsis-${ed.from}`,
					from: ed.from,
					to: ed.to,
					line,
					col,
					severity: ed.severity,
					tier: 1,
					ruleType: "ellipsis-dash",
					message: ed.message,
					source: "ellipsis-dash-linter",
					previewText: ed.found,
					replacementText: ed.replacement,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, ed.from, ed.to)
				});
			}
		} catch {}
		try {
			const bracketDiags = this.bracketChecker.check(targetText);
			for (const b of bracketDiags) {
				if (window && (b.to < window.from || b.from > window.to)) continue;
				let insertPos;
				let insertText;
				if (b.type === "unclosed_open" && b.expectedBracket) {
					const lineEnd = targetText.indexOf("\n", b.from);
					insertPos = lineEnd === -1 ? targetText.length : lineEnd;
					insertText = b.expectedBracket;
				}
				syntacticItems.push({
					id: `syn-bracket-${b.from}`,
					from: b.from,
					to: b.to,
					line: b.line,
					col: b.column,
					severity: b.severity,
					tier: 1,
					ruleType: "bracket-pair",
					message: b.message,
					source: "bracket-pair-checker",
					previewText: b.bracket,
					replacementText: b.type === "mismatched_pair" ? b.expectedBracket : void 0,
					insertPos,
					insertText,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, b.from, b.to)
				});
			}
		} catch {}
		try {
			const typos = this.typoDetector.detectTyposInText(targetText, this.currentCadenceStatus);
			for (const typo of typos) {
				const from = targetText.indexOf(typo.original);
				if (from !== -1) {
					const to = from + typo.original.length;
					if (window && (to < window.from || from > window.to)) continue;
					const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, from);
					if (syntacticItems.some((item) => item.ruleType === "qwerty-typo" && (Math.abs(item.from - from) < 5 || item.previewText?.includes(typo.original) || typo.original.includes(item.previewText || "")))) continue;
					const msg = typo.isTransposition ? `音韻反転タイポ「${typo.original}」を検出しました。` : `誤打鍵タイポ「${typo.original}」を検出しました。`;
					syntacticItems.push({
						id: `syn-typo-${from}`,
						from,
						to,
						line,
						col,
						severity: "warning",
						tier: 1,
						ruleType: "qwerty-typo",
						message: `${msg}（推奨: 「${typo.candidate}」）`,
						source: "qwerty-typo-detector",
						previewText: typo.original,
						replacementText: typo.candidate,
						snippet: NarrativeLinterEngine.extractContextSnippet(targetText, from, to)
					});
				}
			}
		} catch {}
		try {
			const prhMatches = this.prhEngine.scan(targetText);
			for (const match of prhMatches) {
				if (window && (match.to < window.from || match.from > window.to)) continue;
				const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, match.from);
				syntacticItems.push({
					id: `syn-prh-${match.ruleId}-${match.from}`,
					from: match.from,
					to: match.to,
					line,
					col,
					severity: match.action === "replace" ? "error" : "warning",
					tier: 1,
					ruleType: "prh-rule",
					message: match.description ? `表記ゆれ検知（用字用語ルール違反）: 「${match.matchedText}」→「${match.expected}」（${match.description}）` : `表記ゆれ検知（用字用語ルール違反）: 「${match.matchedText}」→「${match.expected}」`,
					source: "prh-rule-engine",
					previewText: match.matchedText,
					replacementText: match.expected,
					snippet: NarrativeLinterEngine.extractContextSnippet(targetText, match.from, match.to)
				});
			}
		} catch {}
		let sensoryAnalysis;
		try {
			sensoryAnalysis = this.sensoryScorer.analyze(syntaxCleanText);
		} catch {}
		const cognitiveSpansList = options?.cognitiveSpans ?? kasaneBlock?.cognitiveSpans ?? [];
		for (const span of cognitiveSpansList) {
			const flags = span.cognitiveFlags;
			if (!flags) continue;
			const from = Math.max(0, Math.min(span.utf16Start, targetText.length));
			const to = Math.max(from, Math.min(span.utf16End, targetText.length));
			if (window && (to < window.from || from > window.to)) continue;
			const { line, col } = NarrativeLinterEngine.offsetToLineCol(targetText, from);
			const previewText = targetText.slice(from, to);
			const snippet = NarrativeLinterEngine.extractContextSnippet(targetText, from, to);
			const isIrreg = (flags & CognitiveFlags.IS_INTENTIONAL_IRREGULARITY) !== 0;
			if ((flags & CognitiveFlags.IS_TAUTOLOGICAL_WARRANT) !== 0) syntacticItems.push({
				id: `cog-logos-tautology-${from}`,
				from,
				to,
				line,
				col,
				severity: isIrreg ? "info" : "warning",
				ruleType: "logos-tautology",
				cognitiveCategory: "logos",
				message: "循環論法・トートロジー論拠（Logos）: 根拠と結論が同一の循環構造に陥っています。",
				source: "cognitive-trinity",
				previewText,
				snippet,
				isIntentionalIrregularity: isIrreg
			});
			if ((flags & CognitiveFlags.IS_ORPHAN_CLAIM) !== 0) syntacticItems.push({
				id: `cog-logos-orphan-${from}`,
				from,
				to,
				line,
				col,
				severity: isIrreg ? "info" : "warning",
				ruleType: "logos-orphan-claim",
				cognitiveCategory: "logos",
				message: "孤立主張（Logos）: 客観的根拠（Evidence）や方杖論拠（Warrant）が不足しています。",
				source: "cognitive-trinity",
				previewText,
				snippet,
				isIntentionalIrregularity: isIrreg
			});
			if ((flags & CognitiveFlags.IS_OVERCONFIDENT_CLAIM) !== 0) {
				if (!syntacticItems.some((item) => item.from === from && item.to === to && item.ruleType === "logos-orphan-claim")) syntacticItems.push({
					id: `cog-logos-overconf-${from}`,
					from,
					to,
					line,
					col,
					severity: isIrreg ? "info" : "warning",
					ruleType: "logos-overconfident",
					cognitiveCategory: "logos",
					message: "過剰確信（Logos）: 接地のない強い断定表現（高モダリティ）が検出されました。",
					source: "cognitive-trinity",
					previewText,
					snippet,
					isIntentionalIrregularity: isIrreg
				});
			}
			if ((flags & CognitiveFlags.HAS_MODALITY_LEAK) !== 0) syntacticItems.push({
				id: `cog-logos-modleak-${from}`,
				from,
				to,
				line,
				col,
				severity: isIrreg ? "info" : "warning",
				ruleType: "logos-modality-leak",
				cognitiveCategory: "logos",
				message: "断定リーク（Logos）: 仮説・判断保留ノードに強い断定モダリティが漏出しています。",
				source: "cognitive-trinity",
				previewText,
				snippet,
				isIntentionalIrregularity: isIrreg
			});
			if ((flags & CognitiveFlags.IS_SYCOPHANTIC_SLOP) !== 0) syntacticItems.push({
				id: `cog-ethos-sycophancy-${from}`,
				from,
				to,
				line,
				col,
				severity: isIrreg ? "info" : "warning",
				ruleType: "ethos-sycophancy",
				cognitiveCategory: "ethos",
				message: "迎合スロップ（Ethos）: 空虚な称賛やクリシェ的迎合表現が検出されました。",
				source: "cognitive-trinity",
				previewText,
				snippet,
				isIntentionalIrregularity: isIrreg
			});
		}
		const zeroPronounItems = this.detectZeroPronouns(syntaxCleanText, options?.entities, window, kasaneBlock);
		const sentences = SyntacticLinterRules.splitSentences(syntaxCleanText);
		let totalScore = 0;
		let countedSentences = 0;
		for (const sent of sentences) {
			if (!sent.sentence.trim()) continue;
			const sScore = SyntacticLinterRules.calculateSyntacticScore(sent.sentence, options?.linterOptions);
			totalScore += sScore;
			countedSentences++;
		}
		let avgScore = countedSentences > 0 ? totalScore / countedSentences * 100 : 100;
		const penaltyItems = syntacticItems.filter((i) => i.severity !== "info");
		if (penaltyItems.length > 0) avgScore = Math.max(0, avgScore - penaltyItems.length * 8);
		if (zeroPronounItems.length > 0) avgScore = Math.max(0, avgScore - zeroPronounItems.length * 5);
		const finalScore = Math.round(Math.min(100, Math.max(0, avgScore)));
		const kasaneTelemetryPayload = options?.kasaneTelemetry ? "texture" in options.kasaneTelemetry ? { kasane: options.kasaneTelemetry } : options.kasaneTelemetry : void 0;
		return {
			syntacticItems,
			zeroPronounItems,
			syntacticScore: finalScore,
			totalWarnings: penaltyItems.length + zeroPronounItems.length,
			analyzedWindow: window,
			sensoryAnalysis,
			kasaneTelemetry: kasaneTelemetryPayload,
			cognitiveSpans: cognitiveSpansList
		};
	}
	/**
	* Identifies sentences with missing subject ('ガ'格) and resolves antecedent candidates using ZeroPronounResolver.
	*/
	detectZeroPronouns(text, knownEntities, window, kasaneTelemetry) {
		const rawSentences = SyntacticLinterRules.splitSentences(text);
		const activeEntities = knownEntities && knownEntities.length > 0 ? knownEntities : [];
		const contextSentences = [];
		const results = [];
		for (let sIdx = 0; sIdx < rawSentences.length; sIdx++) {
			const sText = rawSentences[sIdx].sentence;
			const foundEntitiesInSentence = [];
			for (const ent of activeEntities) if (sText.includes(ent.text)) {
				let caseRole = ent.caseRole ?? "ガ";
				if (sText.includes(`${ent.text}は`)) caseRole = "ハ";
				else if (sText.includes(`${ent.text}が`)) caseRole = "ガ";
				else if (sText.includes(`${ent.text}を`)) caseRole = "ヲ";
				else if (sText.includes(`${ent.text}に`)) caseRole = "ニ";
				foundEntitiesInSentence.push({
					...ent,
					caseRole,
					sentenceDistance: 0
				});
			}
			const genericNounMatches = sText.match(/(?:[男彼彼女兵将軍][はが])/g);
			if (genericNounMatches) for (const m of genericNounMatches) {
				const nounText = m.slice(0, -1);
				if (!foundEntitiesInSentence.some((e) => e.text === nounText)) foundEntitiesInSentence.push({
					id: `gen-${sIdx}-${nounText}`,
					text: nounText,
					entityType: "character",
					sentenceDistance: 0,
					caseRole: m.endsWith("は") ? "ハ" : "ガ",
					salienceScore: 1
				});
			}
			const katakanaEntityMatches = sText.match(/[ァ-ヶー]{2,15}[はが]/g);
			if (katakanaEntityMatches) for (const m of katakanaEntityMatches) {
				const nounText = m.slice(0, -1);
				if (!foundEntitiesInSentence.some((e) => e.text === nounText)) foundEntitiesInSentence.push({
					id: `kata-${sIdx}-${nounText}`,
					text: nounText,
					entityType: "character",
					sentenceDistance: 0,
					caseRole: m.endsWith("は") ? "ハ" : "ガ",
					salienceScore: 1.2
				});
			}
			contextSentences.push({
				sentenceId: `s-${sIdx}`,
				text: sText,
				index: sIdx,
				entities: foundEntitiesInSentence
			});
		}
		const actionPredicateRegex = /([^。、\n]{1,20}?(?:翻した|見据えた|命じた|歩き出した|立ち上がった|走った|睨みつけた|振り返った|呟いた|叫んだ|抜いた|構えた|息を呑んだ|頷いた|微笑んだ|見上げた|告げた|手にした|抱きしめた|口を開いた))[。！!\n]?$/;
		for (let sIdx = 0; sIdx < rawSentences.length; sIdx++) {
			const s = rawSentences[sIdx];
			const sText = s.sentence.trim();
			const hasSubject = /(?:[^\s。、]{1,15})(?:は|が)/.test(sText);
			const isQuotedDialogue = /^[「『（]/.test(sText) && /[」』）]$/.test(sText);
			if (!hasSubject && !isQuotedDialogue) {
				const predMatch = sText.match(actionPredicateRegex);
				if (predMatch) {
					const predicateText = predMatch[1];
					const predLocalIndex = s.sentence.indexOf(predicateText);
					const from = s.from + (predLocalIndex >= 0 ? predLocalIndex : 0);
					const to = from + predicateText.length;
					if (window) {
						if (to < window.from || from > window.to) continue;
					}
					const currentSentence = contextSentences[sIdx];
					const recentSentences = contextSentences.slice(Math.max(0, sIdx - 3), sIdx);
					const candidates = this.zpResolver.collectCandidatesFromContext(currentSentence, recentSentences);
					const fallbackCandidates = candidates.length > 0 ? candidates : activeEntities;
					const ranked = this.zpResolver.rankCandidates("ガ", 0, fallbackCandidates, void 0, kasaneTelemetry ? { kasaneTelemetry } : void 0);
					const best = ranked.length > 0 && ranked[0].anaphoraLikelihood >= .2 ? ranked[0] : null;
					const { line, col } = NarrativeLinterEngine.offsetToLineCol(text, from);
					const candidateList = ranked.filter((r) => r.anaphoraLikelihood >= .2).slice(0, 3).map((r) => ({
						text: r.candidate.text,
						likelihood: Math.round(r.anaphoraLikelihood * 100),
						entityType: r.candidate.entityType,
						distance: r.candidate.sentenceDistance
					}));
					const bestCand = best ? {
						text: best.candidate.text,
						likelihood: Math.round(best.anaphoraLikelihood * 100),
						entityType: best.candidate.entityType,
						distance: best.candidate.sentenceDistance
					} : null;
					const candidateMsg = bestCand ? `推定主語: 「${bestCand.text}」（適合度: ${bestCand.likelihood}%）` : "文脈からの主語推定が必要です";
					results.push({
						id: `zp-${sIdx}-${from}`,
						from,
						to,
						line,
						col,
						predicateText,
						omittedCase: "ガ",
						zeroPronounScore: best ? best.anaphoraLikelihood : .8,
						bestCandidate: bestCand,
						candidates: candidateList,
						message: `主語（ガ格）抜け検知: 述語「${predicateText}」/ ${candidateMsg}`,
						previewText: predicateText,
						snippet: s.sentence.trim()
					});
				}
			}
		}
		return results;
	}
	/**
	* Integrates raw multi-task inference tensor outputs from Narrative-Nano Pro v14
	* into structured literary quality diagnostics and causal DAG events.
	*/
	integrateModelInference(baseResult, outputs, options) {
		const isLiterary = (options?.genreProfile ?? this.genreProfile) === "literary";
		const { text, seqLen, offsetStart = 0 } = outputs;
		const povItems = isLiterary && baseResult.povItems ? [...baseResult.povItems] : [];
		const eventActionItems = baseResult.eventActionItems ? [...baseResult.eventActionItems] : [];
		const entitySpanItems = baseResult.entitySpanItems ? [...baseResult.entitySpanItems] : [];
		const connectiveItems = baseResult.connectiveItems ? [...baseResult.connectiveItems] : [];
		const actionNames = [
			"None",
			"Acquire",
			"Drop",
			"Move",
			"Speak",
			"StateChange"
		];
		const connNames = [
			"None",
			"Causal",
			"Adversative",
			"Temporal",
			"Additive"
		];
		if (isLiterary && outputs.epistemic) {
			const epi = outputs.epistemic;
			const quoteRanges = NarrativeLinterEngine.getQuoteAndLetterRanges(text);
			for (let i = 0; i < Math.min(seqLen, text.length); i++) {
				const score = typeof epi[i] === "number" ? epi[i] : epi[i];
				if (score >= .6) {
					if (quoteRanges.some((r) => i >= r.from && i < r.to)) continue;
					const charOffset = offsetStart + i;
					const { line, col } = NarrativeLinterEngine.offsetToLineCol(text, charOffset);
					const snippet = NarrativeLinterEngine.extractContextSnippet(text, charOffset, charOffset + 1);
					povItems.push({
						id: `pov-${charOffset}`,
						from: charOffset,
						to: charOffset + 1,
						line,
						col,
						epistemicScore: score,
						message: `強い内面描写・認識POV（スコア: ${(score * 100).toFixed(1)}%）が検出されました。視点の一貫性を確認してください。`,
						snippet
					});
				}
			}
		}
		if (outputs.event_action) {
			const act = outputs.event_action;
			for (let i = 0; i < Math.min(seqLen, text.length); i++) {
				let maxAct = 0;
				let maxScore = -Infinity;
				for (let c = 0; c < 6; c++) {
					const val = act[i * 6 + c] ?? 0;
					if (val > maxScore) {
						maxScore = val;
						maxAct = c;
					}
				}
				if (maxAct > 0) {
					const charOffset = offsetStart + i;
					eventActionItems.push({
						id: `act-${charOffset}-${maxAct}`,
						from: charOffset,
						to: charOffset + 1,
						actionType: actionNames[maxAct],
						actionId: maxAct,
						text: text[i] || ""
					});
				}
			}
		}
		if (outputs.entity) {
			const ent = outputs.entity;
			let currentEntityStart = null;
			for (let i = 0; i < Math.min(seqLen, text.length); i++) {
				let maxEnt = 0;
				let maxScore = -Infinity;
				for (let c = 0; c < 4; c++) {
					const val = ent[i * 4 + c] ?? 0;
					if (val > maxScore) {
						maxScore = val;
						maxEnt = c;
					}
				}
				const charOffset = offsetStart + i;
				if (maxEnt === 1) {
					if (currentEntityStart !== null) entitySpanItems.push({
						id: `ent-${currentEntityStart}`,
						from: currentEntityStart,
						to: charOffset,
						text: text.slice(currentEntityStart - offsetStart, i),
						type: "NamedEntity"
					});
					currentEntityStart = charOffset;
				} else if (maxEnt === 3 && currentEntityStart !== null) {
					entitySpanItems.push({
						id: `ent-${currentEntityStart}`,
						from: currentEntityStart,
						to: charOffset + 1,
						text: text.slice(currentEntityStart - offsetStart, i + 1),
						type: "NamedEntity"
					});
					currentEntityStart = null;
				} else if (maxEnt === 0 && currentEntityStart !== null) {
					entitySpanItems.push({
						id: `ent-${currentEntityStart}`,
						from: currentEntityStart,
						to: charOffset,
						text: text.slice(currentEntityStart - offsetStart, i),
						type: "NamedEntity"
					});
					currentEntityStart = null;
				}
			}
			if (currentEntityStart !== null) entitySpanItems.push({
				id: `ent-${currentEntityStart}`,
				from: currentEntityStart,
				to: offsetStart + Math.min(seqLen, text.length),
				text: text.slice(currentEntityStart - offsetStart, Math.min(seqLen, text.length)),
				type: "NamedEntity"
			});
		}
		if (outputs.connective) {
			const conn = outputs.connective;
			let maxConn = 0;
			let maxScore = -Infinity;
			for (let c = 0; c < 5; c++) {
				const val = conn[c] ?? 0;
				if (val > maxScore) {
					maxScore = val;
					maxConn = c;
				}
			}
			if (maxConn > 0) connectiveItems.push({
				id: `conn-${offsetStart}`,
				from: offsetStart,
				to: offsetStart + Math.min(10, text.length),
				relationType: connNames[maxConn],
				relationId: maxConn,
				text: text.slice(0, 10)
			});
		}
		const zeroPronounItems = baseResult.zeroPronounItems ? [...baseResult.zeroPronounItems] : [];
		if (outputs.case) {
			const caseData = outputs.case;
			for (const zp of zeroPronounItems) {
				const localFrom = Math.max(0, zp.from - offsetStart);
				const localTo = Math.min(seqLen, zp.to - offsetStart);
				if (localFrom < seqLen && localTo >= localFrom) {
					let gaSum = 0;
					let count = 0;
					for (let p = localFrom; p <= localTo && p < seqLen; p++) {
						gaSum += caseData[p * 10 + 0] ?? 0;
						count++;
					}
					if ((count > 0 ? gaSum / count : 0) < .2) zp.zeroPronounScore = Math.min(1, zp.zeroPronounScore * 1.15);
				}
			}
		}
		const priorPovCount = baseResult.povItems?.length ?? 0;
		const baseWarningsExcludingPov = Math.max(0, baseResult.totalWarnings - priorPovCount);
		return {
			...baseResult,
			povItems,
			eventActionItems,
			entitySpanItems,
			connectiveItems,
			zeroPronounItems,
			modelInferenceActive: true,
			totalWarnings: baseWarningsExcludingPov + povItems.length
		};
	}
	/**
	* Statically verifies cross-chapter foreshadowing lifecycles and chronology/aging consistency
	* across manuscript project files (WorldCraft VFS).
	*/
	static linkProjectChapters(chapters) {
		return CrossChapterLinkerEngine.linkProjectChapters(chapters);
	}
	/**
	* Instance method wrapper for linkProjectChapters.
	*/
	linkProjectChapters(chapters) {
		return CrossChapterLinkerEngine.linkProjectChapters(chapters);
	}
};
//#endregion
//#region src/core/editor/StyleDiscomfortDetector.ts
/**
* Built-in rules for double negative expressions and excessive keigo.
*/
var BUILTIN_DISCOMFORT_RULES = [
	{
		pattern: /ないわけではな(?:い|かった|く)(?:が)?/g,
		category: "double_negative",
		message: "二重否定の構文です。まわりくどい印象を与える可能性があります。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /ないわけじゃな(?:い|かった|く)/g,
		category: "double_negative",
		message: "二重否定の構文（口語）です。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /なくもな(?:い|かった|く)(?:が)?/g,
		category: "double_negative",
		message: "二重否定の構文です。断定を避ける表現ですが文章が複雑になります。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /(?:なく|く)はな(?:い|かった|く)/g,
		category: "double_negative",
		message: "二重否定の構文です。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /ないこともな(?:い|かった|く)(?:が)?/g,
		category: "double_negative",
		message: "二重否定の構文です。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /ないでもな(?:い|かった|く)/g,
		category: "double_negative",
		message: "二重否定の構文です。",
		suggestions: ["（肯定文に簡素化）"]
	},
	{
		pattern: /(?:し|でき|分から|わから|言わ)なくもない/g,
		category: "double_negative",
		message: "二重否定の構文です。",
		suggestions: ["（肯定表現に修正）"]
	},
	{
		pattern: /お見えになられる/g,
		category: "excessive_keigo",
		message: "「お見えになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お見えになる", "来られる"]
	},
	{
		pattern: /お越しになられる/g,
		category: "excessive_keigo",
		message: "「お越しになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お越しになる", "来られる"]
	},
	{
		pattern: /ご覧になられる/g,
		category: "excessive_keigo",
		message: "「ご覧になる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["ご覧になる", "見られる"]
	},
	{
		pattern: /お召し上がりになられる/g,
		category: "excessive_keigo",
		message: "「お召し上がりになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お召し上がりになる", "召し上がる"]
	},
	{
		pattern: /(?:おっしゃられる|仰られる)/g,
		category: "excessive_keigo",
		message: "「おっしゃる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["おっしゃる", "言われる"]
	},
	{
		pattern: /お帰りになられる/g,
		category: "excessive_keigo",
		message: "「お帰りになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お帰りになる", "帰られる"]
	},
	{
		pattern: /お読みになられる/g,
		category: "excessive_keigo",
		message: "「お読みになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お読みになる", "読まれる"]
	},
	{
		pattern: /お聞きになられる/g,
		category: "excessive_keigo",
		message: "「お聞きになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["お聞きになる", "聞かれる"]
	},
	{
		pattern: /おいでになられる/g,
		category: "excessive_keigo",
		message: "「おいでになる（尊敬語）」と「〜られる（尊敬語）」の二重敬語です。",
		suggestions: ["おいでになる", "来られる"]
	},
	{
		pattern: /ご提示される/g,
		category: "excessive_keigo",
		message: "「ご〜される」は過剰敬語・誤用の可能性があります。",
		suggestions: [
			"ご提示する",
			"提示される",
			"ご提示いただく"
		]
	},
	{
		pattern: /ご出席される/g,
		category: "excessive_keigo",
		message: "「ご〜される」は過剰敬語の可能性があります。",
		suggestions: ["ご出席なさる", "出席される"]
	},
	{
		pattern: /ご案内される/g,
		category: "excessive_keigo",
		message: "「ご〜される」は過剰敬語の可能性があります。",
		suggestions: ["ご案内する", "案内される"]
	},
	{
		pattern: /ご検討される/g,
		category: "excessive_keigo",
		message: "「ご〜される」は過剰敬語の可能性があります。",
		suggestions: ["ご検討なさる", "検討される"]
	},
	{
		pattern: /拝見させていただく/g,
		category: "excessive_keigo",
		message: "「拝見する（謙譲語）」と「させていただく（許可・謙譲）」の過剰敬語です。",
		suggestions: ["拝見する", "拝見いたします"]
	},
	{
		pattern: /(社長|部長|課長|会長|専務|常務)様/g,
		category: "excessive_keigo",
		message: "役職名には敬称（様）が含まれるため二重敬義となります。",
		suggestions: (matchText) => {
			const title = matchText.replace(/様$/, "");
			return [title, `〇〇${title}`];
		}
	}
];
var StyleDiscomfortDetector = class {
	rules = [];
	constructor(customRules = []) {
		this.rules = [...BUILTIN_DISCOMFORT_RULES, ...customRules];
	}
	/**
	* Adds a new detection rule to the engine.
	*/
	addRule(rule) {
		this.rules.push(rule);
	}
	/**
	* Replaces all current rules with the provided list.
	*/
	setRules(rules) {
		this.rules = [...rules];
	}
	/**
	* Returns copy of active rules.
	*/
	getRules() {
		return [...this.rules];
	}
	/**
	* Scans input manuscript text for double negative and excessive keigo issues.
	* Skips detection if options.isComposing is true (IME input active).
	*/
	detect(text, options) {
		if (options?.isComposing) return [];
		if (!text) return [];
		const diagnostics = [];
		for (const rule of this.rules) {
			const regex = rule.pattern instanceof RegExp ? new RegExp(rule.pattern.source, rule.pattern.flags.includes("g") ? rule.pattern.flags : rule.pattern.flags + "g") : new RegExp(rule.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
			regex.lastIndex = 0;
			let match;
			while ((match = regex.exec(text)) !== null) {
				const matchText = match[0];
				const from = match.index;
				const to = from + matchText.length;
				const suggestions = typeof rule.suggestions === "function" ? rule.suggestions(matchText) : [...rule.suggestions];
				diagnostics.push({
					from,
					to,
					category: rule.category,
					severity: rule.severity ?? "warning",
					text: matchText,
					message: rule.message,
					suggestions
				});
			}
		}
		diagnostics.sort((a, b) => a.from - b.from || b.to - a.to);
		return diagnostics;
	}
};
//#endregion
//#region src/core/editor/PunctuationRhythmAnalyzer.ts
var PunctuationRhythmAnalyzer = class {
	maxSentenceLengthThreshold;
	maxCommaCountThreshold;
	sparseCommaLengthThreshold;
	constructor(options) {
		this.maxSentenceLengthThreshold = options?.maxSentenceLengthThreshold ?? 80;
		this.maxCommaCountThreshold = options?.maxCommaCountThreshold ?? 4;
		this.sparseCommaLengthThreshold = options?.sparseCommaLengthThreshold ?? 40;
	}
	/**
	* Updates configuration options.
	*/
	setOptions(options) {
		if (options.maxSentenceLengthThreshold !== void 0) this.maxSentenceLengthThreshold = options.maxSentenceLengthThreshold;
		if (options.maxCommaCountThreshold !== void 0) this.maxCommaCountThreshold = options.maxCommaCountThreshold;
		if (options.sparseCommaLengthThreshold !== void 0) this.sparseCommaLengthThreshold = options.sparseCommaLengthThreshold;
	}
	/**
	* Analyzes the given text for punctuation rhythm, sentence statistics, issues, and score.
	*/
	analyze(text, options) {
		const isComposing = options?.isComposing ?? false;
		const displayMap = options?.displayMap ?? options?.displayMap;
		if (isComposing || !text || text.trim().length === 0) return this.createEmptyResult();
		const maxLenThreshold = options?.maxSentenceLengthThreshold ?? this.maxSentenceLengthThreshold;
		const maxCommaThreshold = options?.maxCommaCountThreshold ?? this.maxCommaCountThreshold;
		const sparseThreshold = options?.sparseCommaLengthThreshold ?? this.sparseCommaLengthThreshold;
		const sentenceRegex = /[^。！？!?\n]+[。！？!?\n]?|\n/g;
		let match;
		const sentences = [];
		let sentenceIndex = 0;
		while ((match = sentenceRegex.exec(text)) !== null) {
			const sentenceText = match[0];
			if (!sentenceText || sentenceText === "\n" || sentenceText.trim().length === 0) continue;
			const rawFrom = match.index;
			const rawTo = match.index + sentenceText.length;
			let from = rawFrom;
			let to = rawTo;
			if (displayMap) {
				from = displayMap.toDisplayOffset(rawFrom);
				to = displayMap.toDisplayOffset(rawTo);
			}
			const commas = sentenceText.match(/、/g);
			const commaCount = commas ? commas.length : 0;
			const segments = sentenceText.split("、");
			let maxSpanWithoutComma = 0;
			for (const seg of segments) if (seg.length > maxSpanWithoutComma) maxSpanWithoutComma = seg.length;
			sentences.push({
				index: sentenceIndex++,
				from,
				to,
				text: sentenceText,
				charCount: sentenceText.length,
				commaCount,
				maxSpanWithoutComma
			});
		}
		if (sentences.length === 0) return this.createEmptyResult();
		const issues = [];
		for (const s of sentences) {
			if (s.charCount > maxLenThreshold) issues.push({
				type: "long_sentence",
				severity: "warning",
				from: s.from,
				to: s.to,
				sentenceIndex: s.index,
				sentenceText: s.text,
				charCount: s.charCount,
				commaCount: s.commaCount,
				message: `【長文過多】1文の文字数が${s.charCount}文字であり、推奨値（${maxLenThreshold}文字以下）を超えています。適切な位置で文を分割してください。`,
				suggestions: ["接続詞や「〜が」「〜ので」で文を2つ以上に分割する", "修飾語句を整理して短く簡潔な文にする"]
			});
			if (s.commaCount >= maxCommaThreshold) issues.push({
				type: "dense_punctuation",
				severity: "warning",
				from: s.from,
				to: s.to,
				sentenceIndex: s.index,
				sentenceText: s.text,
				charCount: s.charCount,
				commaCount: s.commaCount,
				message: `【読点過密】1文の中に読点（、）が${s.commaCount}個使用されており、過密状態です（推奨上限: ${maxCommaThreshold - 1}個）。文章を分割するか不要な読点を削ってください。`,
				suggestions: ["1つの文に複数の述語が並んでいる場合は、文を分ける", "過剰な読点を削除してテンポを整える"]
			});
			if (s.maxSpanWithoutComma >= sparseThreshold) issues.push({
				type: "sparse_punctuation",
				severity: "info",
				from: s.from,
				to: s.to,
				sentenceIndex: s.index,
				sentenceText: s.text,
				charCount: s.charCount,
				commaCount: s.commaCount,
				message: `【読点過疎】読点（、）がない区間が${s.maxSpanWithoutComma}文字続いています（推奨: ${sparseThreshold}文字未満で息継ぎの読点を配置）。読点を補うか息継ぎポイントを調整してください。`,
				suggestions: ["主語の後や節の区切りに適度に読点（、）を挿入する", "長い修飾節の直後に読点を置いて視認性を高める"]
			});
		}
		const totalSentences = sentences.length;
		const totalChars = sentences.reduce((sum, s) => sum + s.charCount, 0);
		const totalCommas = sentences.reduce((sum, s) => sum + s.commaCount, 0);
		const stats = {
			totalSentences,
			totalChars,
			totalCommas,
			avgSentenceLength: Number((totalChars / totalSentences).toFixed(1)),
			avgCommasPerSentence: Number((totalCommas / totalSentences).toFixed(2)),
			maxSentenceLength: Math.max(...sentences.map((s) => s.charCount)),
			minSentenceLength: Math.min(...sentences.map((s) => s.charCount)),
			longSentenceCount: issues.filter((i) => i.type === "long_sentence").length,
			densePunctuationCount: issues.filter((i) => i.type === "dense_punctuation").length,
			sparsePunctuationCount: issues.filter((i) => i.type === "sparse_punctuation").length
		};
		return {
			score: this.calculateHealthScore(stats, issues),
			stats,
			sentences,
			issues
		};
	}
	/**
	* Calculates overall text rhythm health score on a 0-100 scale.
	*/
	calculateHealthScore(stats, issues) {
		let score = 100;
		for (const issue of issues) if (issue.type === "long_sentence") score -= 15;
		else if (issue.type === "dense_punctuation") score -= 10;
		else if (issue.type === "sparse_punctuation") score -= 8;
		if (stats.avgSentenceLength > 60) score -= Math.min(15, Math.round((stats.avgSentenceLength - 60) * .5));
		if (stats.avgCommasPerSentence > 2.5) score -= Math.min(10, Math.round((stats.avgCommasPerSentence - 2.5) * 5));
		return Math.max(0, Math.min(100, Math.round(score)));
	}
	/**
	* Returns empty result structure for blank inputs or IME composition states.
	*/
	createEmptyResult() {
		return {
			score: 100,
			stats: {
				totalSentences: 0,
				totalChars: 0,
				totalCommas: 0,
				avgSentenceLength: 0,
				avgCommasPerSentence: 0,
				maxSentenceLength: 0,
				minSentenceLength: 0,
				longSentenceCount: 0,
				densePunctuationCount: 0,
				sparsePunctuationCount: 0
			},
			sentences: [],
			issues: []
		};
	}
};
//#endregion
//#region src/core/editor/ExclamationSpacingFormatter.ts
var DEFAULT_OPTIONS = {
	convertHalfWidthToFullWidth: true,
	skipAtLineEnd: true,
	skipBeforeClosingBracket: true
};
var CLOSING_BRACKETS = /* @__PURE__ */ new Set([
	"」",
	"』",
	"）",
	"］",
	"}",
	"]",
	")",
	"”",
	"’",
	"＞",
	">",
	"≫",
	"»",
	"›",
	"】",
	"〉",
	"〕",
	"』",
	"’"
]);
var EXCLAMATION_QUESTION_MARKS = /* @__PURE__ */ new Set([
	"！",
	"？",
	"!",
	"?"
]);
var ExclamationSpacingFormatter = class ExclamationSpacingFormatter {
	/**
	* Checks if a character is an exclamation or question mark (full-width or half-width).
	*/
	static isExclamationOrQuestion(char) {
		return EXCLAMATION_QUESTION_MARKS.has(char);
	}
	/**
	* Scans text and returns diagnostics for missing full-width spaces after ！ and ？.
	*/
	lint(text, options) {
		if (options?.isComposing) return [];
		const opts = {
			...DEFAULT_OPTIONS,
			...options
		};
		const diagnostics = [];
		const len = text.length;
		let i = 0;
		while (i < len) {
			const char = text[i];
			if (!ExclamationSpacingFormatter.isExclamationOrQuestion(char)) {
				i++;
				continue;
			}
			let sequenceStart = i;
			let sequenceEnd = i;
			while (sequenceEnd + 1 < len && ExclamationSpacingFormatter.isExclamationOrQuestion(text[sequenceEnd + 1])) sequenceEnd++;
			const nextCharIdx = sequenceEnd + 1;
			const hasHalfWidthMark = Array.from(text.slice(sequenceStart, sequenceEnd + 1)).some((c) => c === "!" || c === "?");
			if (nextCharIdx >= len) {
				if (opts.convertHalfWidthToFullWidth && hasHalfWidthMark) diagnostics.push({
					from: sequenceStart,
					to: sequenceEnd + 1,
					severity: "info",
					message: "半角の感嘆符・疑問符を全角（！・？）に変換できます",
					char: text.slice(sequenceStart, sequenceEnd + 1),
					fixable: true
				});
				i = sequenceEnd + 1;
				continue;
			}
			const nextChar = text[nextCharIdx];
			if (opts.skipAtLineEnd && (nextChar === "\n" || nextChar === "\r")) {
				if (opts.convertHalfWidthToFullWidth && hasHalfWidthMark) diagnostics.push({
					from: sequenceStart,
					to: sequenceEnd + 1,
					severity: "info",
					message: "半角の感嘆符・疑問符を全角（！・？）に変換できます",
					char: text.slice(sequenceStart, sequenceEnd + 1),
					fixable: true
				});
				i = sequenceEnd + 1;
				continue;
			}
			if (opts.skipBeforeClosingBracket && CLOSING_BRACKETS.has(nextChar)) {
				if (opts.convertHalfWidthToFullWidth && hasHalfWidthMark) diagnostics.push({
					from: sequenceStart,
					to: sequenceEnd + 1,
					severity: "info",
					message: "半角の感嘆符・疑問符を全角（！・？）に変換できます",
					char: text.slice(sequenceStart, sequenceEnd + 1),
					fixable: true
				});
				i = sequenceEnd + 1;
				continue;
			}
			if (nextChar === "　") {
				if (opts.convertHalfWidthToFullWidth && hasHalfWidthMark) diagnostics.push({
					from: sequenceStart,
					to: sequenceEnd + 1,
					severity: "info",
					message: "半角の感嘆符・疑問符を全角（！・？）に変換できます",
					char: text.slice(sequenceStart, sequenceEnd + 1),
					fixable: true
				});
				i = sequenceEnd + 1;
				continue;
			}
			const isHalfWidthSpace = nextChar === " ";
			diagnostics.push({
				from: sequenceStart,
				to: nextCharIdx + (isHalfWidthSpace ? 1 : 0),
				severity: "warning",
				message: isHalfWidthSpace ? "感嘆符・疑問符の直後は半角空白ではなく全角空白（　）を挿入してください" : "感嘆符・疑問符の直後に全角空白（　）がありません",
				char: text.slice(sequenceStart, sequenceEnd + 1),
				fixable: true
			});
			i = sequenceEnd + 1;
		}
		return diagnostics;
	}
	/**
	* Formats text by inserting full-width spaces after exclamation and question marks
	* and optionally converting half-width !/? to full-width ！/？.
	*/
	format(text, options) {
		if (options?.isComposing) return {
			formattedText: text,
			fixesApplied: 0
		};
		const opts = {
			...DEFAULT_OPTIONS,
			...options
		};
		let fixesApplied = 0;
		let result = "";
		const len = text.length;
		let i = 0;
		while (i < len) {
			const char = text[i];
			if (!ExclamationSpacingFormatter.isExclamationOrQuestion(char)) {
				result += char;
				i++;
				continue;
			}
			let sequenceStart = i;
			let sequenceEnd = i;
			while (sequenceEnd + 1 < len && ExclamationSpacingFormatter.isExclamationOrQuestion(text[sequenceEnd + 1])) sequenceEnd++;
			let sequenceText = text.slice(sequenceStart, sequenceEnd + 1);
			if (opts.convertHalfWidthToFullWidth) {
				const converted = sequenceText.replace(/!/g, "！").replace(/\?/g, "？");
				if (converted !== sequenceText) {
					fixesApplied++;
					sequenceText = converted;
				}
			}
			result += sequenceText;
			const nextCharIdx = sequenceEnd + 1;
			if (nextCharIdx >= len) {
				i = sequenceEnd + 1;
				continue;
			}
			const nextChar = text[nextCharIdx];
			const isAtLineEnd = opts.skipAtLineEnd && (nextChar === "\n" || nextChar === "\r");
			const isBeforeClosingBracket = opts.skipBeforeClosingBracket && CLOSING_BRACKETS.has(nextChar);
			if (isAtLineEnd || isBeforeClosingBracket || nextChar === "　") {
				i = sequenceEnd + 1;
				continue;
			}
			if (nextChar === " ") {
				result += "　";
				fixesApplied++;
				i = nextCharIdx + 1;
			} else {
				result += "　";
				fixesApplied++;
				i = sequenceEnd + 1;
			}
		}
		return {
			formattedText: result,
			fixesApplied
		};
	}
};
//#endregion
//#region src/core/editor/ParagraphCadenceAnalyzer.ts
var ParagraphCadenceAnalyzer = class ParagraphCadenceAnalyzer {
	static DEFAULT_BLACK_WALL_THRESHOLD = 300;
	static DEFAULT_SHORT_CONTRAST_THRESHOLD = 25;
	static DEFAULT_MOVING_AVERAGE_WINDOW = 3;
	static DEFAULT_CHARS_PER_LINE = 40;
	movingAverageWindow;
	blackWallThreshold;
	shortContrastThreshold;
	charsPerLine;
	constructor(options) {
		this.movingAverageWindow = options?.movingAverageWindow ?? ParagraphCadenceAnalyzer.DEFAULT_MOVING_AVERAGE_WINDOW;
		this.blackWallThreshold = options?.blackWallThreshold ?? ParagraphCadenceAnalyzer.DEFAULT_BLACK_WALL_THRESHOLD;
		this.shortContrastThreshold = options?.shortContrastThreshold ?? ParagraphCadenceAnalyzer.DEFAULT_SHORT_CONTRAST_THRESHOLD;
		this.charsPerLine = options?.charsPerLine ?? ParagraphCadenceAnalyzer.DEFAULT_CHARS_PER_LINE;
	}
	/**
	* Strips Aozora Bunko ruby annotations and command tags.
	*/
	static stripAozoraMarkup(text) {
		if (!text) return "";
		return text.replace(/｜([^《\r\n]+)《[^》\r\n]+》/g, "$1").replace(/([\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]+)《[^》\r\n]+》/g, "$1").replace(/《《([^》\r\n]+)》》/g, "$1").replace(/［＃[^］\r\n]+］/g, "").replace(/〔[^〕\r\n]+〕/g, "");
	}
	/**
	* Analyzes text paragraphs and generates cadence, tempo wave, heatmap, and rhythm health score.
	*/
	analyze(rawText, options) {
		const windowSize = options?.movingAverageWindow ?? this.movingAverageWindow;
		const wallThreshold = options?.blackWallThreshold ?? this.blackWallThreshold;
		const shortThreshold = options?.shortContrastThreshold ?? this.shortContrastThreshold;
		const charsPerLine = options?.charsPerLine ?? this.charsPerLine;
		if (!rawText || rawText.length === 0) return {
			paragraphs: [],
			charCounts: [],
			lineCounts: [],
			movingAverages: [],
			totalParagraphs: 0,
			totalChars: 0,
			totalLines: 0,
			averageCharCount: 0,
			blackWallCount: 0,
			emptyLineCount: 0,
			shortContrastCount: 0,
			dialogueCount: 0,
			rhythmHealthScore: 100,
			advice: [{
				level: "info",
				message: "本文が入力されていません。"
			}]
		};
		const rawLines = rawText.split("\n");
		const cleanedLines = rawLines.map((line) => ParagraphCadenceAnalyzer.stripAozoraMarkup(line));
		const charCounts = cleanedLines.map((line) => line.trim().length);
		const lineCounts = charCounts.map((count) => {
			if (count === 0) return 1;
			return Math.max(1, Math.ceil(count / charsPerLine));
		});
		const movingAverages = this.calculateMovingAverages(charCounts, windowSize);
		let blackWallCount = 0;
		let emptyLineCount = 0;
		let shortContrastCount = 0;
		let dialogueCount = 0;
		const paragraphs = [];
		for (let i = 0; i < rawLines.length; i++) {
			const raw = rawLines[i];
			const cleaned = cleanedLines[i];
			const count = charCounts[i];
			const lineCount = lineCounts[i];
			const trimmed = cleaned.trim();
			const isEmpty = count === 0;
			const isDialogue = !isEmpty && (trimmed.startsWith("「") || trimmed.startsWith("『"));
			let pattern = "normal";
			if (isEmpty) {
				pattern = "empty_line";
				emptyLineCount++;
			} else if (count > wallThreshold) {
				pattern = "black_wall";
				blackWallCount++;
			} else if (isDialogue) {
				pattern = "dialogue";
				dialogueCount++;
			} else {
				const prevCount = i > 0 ? charCounts[i - 1] : 0;
				const nextCount = i < charCounts.length - 1 ? charCounts[i + 1] : 0;
				if (count <= shortThreshold && (prevCount > shortThreshold * 2 || nextCount > shortThreshold * 2 || movingAverages[i] > shortThreshold * 2)) {
					pattern = "short_contrast";
					shortContrastCount++;
				}
			}
			const depthIntensity = this.calculateDepthIntensity(count, wallThreshold);
			const colorDepthCode = this.getColorDepthCode(depthIntensity, pattern);
			paragraphs.push({
				index: i,
				rawText: raw,
				cleanedText: cleaned,
				charCount: count,
				lineCount,
				isDialogue,
				isEmpty,
				pattern,
				movingAverage: movingAverages[i],
				depthIntensity,
				colorDepthCode
			});
		}
		const totalParagraphs = paragraphs.length;
		const totalChars = charCounts.reduce((sum, c) => sum + c, 0);
		const totalLines = lineCounts.reduce((sum, l) => sum + l, 0);
		const nonCount = charCounts.filter((c) => c > 0);
		const averageCharCount = nonCount.length > 0 ? Number((totalChars / nonCount.length).toFixed(1)) : 0;
		const { rhythmHealthScore, advice } = this.evaluateRhythmHealth({
			paragraphs,
			charCounts,
			blackWallCount,
			emptyLineCount,
			shortContrastCount,
			totalParagraphs,
			averageCharCount
		});
		return {
			paragraphs,
			charCounts,
			lineCounts,
			movingAverages,
			totalParagraphs,
			totalChars,
			totalLines,
			averageCharCount,
			blackWallCount,
			emptyLineCount,
			shortContrastCount,
			dialogueCount,
			rhythmHealthScore,
			advice
		};
	}
	/**
	* Calculates moving average array with specified sliding window size.
	*/
	calculateMovingAverages(values, windowSize) {
		if (values.length === 0) return [];
		const halfWindow = Math.floor(windowSize / 2);
		const result = [];
		for (let i = 0; i < values.length; i++) {
			const start = Math.max(0, i - halfWindow);
			const end = Math.min(values.length - 1, i + halfWindow);
			let sum = 0;
			let count = 0;
			for (let j = start; j <= end; j++) {
				sum += values[j];
				count++;
			}
			result.push(Number((sum / count).toFixed(1)));
		}
		return result;
	}
	/**
	* Calculates heatmap depth intensity (0.0 to 1.0).
	*/
	calculateDepthIntensity(charCount, blackWallThreshold) {
		if (charCount === 0) return 0;
		const ratio = charCount / blackWallThreshold;
		return Number(Math.min(1, Math.max(.05, ratio)).toFixed(2));
	}
	/**
	* Maps depth intensity and pattern type to UI Heatmap CSS hex color depth codes.
	*/
	getColorDepthCode(intensity, pattern) {
		if (pattern === "empty_line") return "#f8f9fa";
		if (pattern === "black_wall") return "#800026";
		if (intensity < .15) return "#edf8fb";
		if (intensity < .35) return "#b2e2e2";
		if (intensity < .55) return "#66c2a4";
		if (intensity < .75) return "#2ca25f";
		if (intensity < .9) return "#e6550d";
		return "#bd0026";
	}
	/**
	* Evaluates overall paragraph rhythm health score and generates actionable diagnostic advice.
	*/
	evaluateRhythmHealth(params) {
		const { paragraphs, charCounts, blackWallCount, emptyLineCount, shortContrastCount, totalParagraphs } = params;
		let score = 100;
		const advice = [];
		if (blackWallCount > 0) {
			const penalty = Math.min(45, blackWallCount * 15);
			score -= penalty;
			const wallIndices = paragraphs.filter((p) => p.pattern === "black_wall").map((p) => p.index + 1);
			advice.push({
				level: blackWallCount >= 3 ? "error" : "warning",
				message: `【黒い壁警告】300字を超える長大段落が${blackWallCount}箇所存在します（段落: ${wallIndices.join(", ")}）。適宜改行や会話文を挟んで視覚的圧迫感を軽減してください。`,
				paragraphIndex: wallIndices[0] - 1
			});
		}
		let consecutiveLong = 0;
		let maxConsecutiveLong = 0;
		for (const count of charCounts) if (count > 180) {
			consecutiveLong++;
			if (consecutiveLong > maxConsecutiveLong) maxConsecutiveLong = consecutiveLong;
		} else consecutiveLong = 0;
		if (maxConsecutiveLong >= 3) {
			score -= 15;
			advice.push({
				level: "warning",
				message: `【連続長文段落】180字以上の長文段落が${maxConsecutiveLong}連続しています。1行空きや短い対比段落を挟んでテンポの波を作ってください。`
			});
		}
		if (totalParagraphs >= 5) {
			const nonZero = charCounts.filter((c) => c > 0);
			if (nonZero.length >= 5) {
				const mean = nonZero.reduce((a, b) => a + b, 0) / nonZero.length;
				const variance = nonZero.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / nonZero.length;
				if (Math.sqrt(variance) < 12 && mean > 40) {
					score -= 10;
					advice.push({
						level: "info",
						message: "【リズム一様】段落の文字数が均一化しています。長短の起伏（抑揚の波）をつけると読者の没入感が高まります。"
					});
				}
			}
		}
		let consecutiveEmpty = 0;
		let maxConsecutiveEmpty = 0;
		for (const count of charCounts) if (count === 0) {
			consecutiveEmpty++;
			if (consecutiveEmpty > maxConsecutiveEmpty) maxConsecutiveEmpty = consecutiveEmpty;
		} else consecutiveEmpty = 0;
		if (maxConsecutiveEmpty >= 3) {
			score -= 10;
			advice.push({
				level: "warning",
				message: `【過剰な空行】3行以上の連続空行が検出されました（最大${maxConsecutiveEmpty}連続空行）。`
			});
		}
		if (shortContrastCount > 0 && blackWallCount === 0 && maxConsecutiveLong < 3) advice.push({
			level: "info",
			message: "✨ 短い対比段落と適度な空行が効いており、文章テンポ（抑揚の波）が健全に保たれています。"
		});
		return {
			rhythmHealthScore: Math.max(0, Math.min(100, score)),
			advice
		};
	}
};
//#endregion
//#region src/core/editor/PovConsistencyAnalyzer.ts
var PSYCHOLOGICAL_MARKERS = [
	"と思った",
	"と心の中で",
	"と念じた",
	"と祈った",
	"と胸を痛めた",
	"と安堵した",
	"と痛感した",
	"と危惧した",
	"と直感した",
	"と確信した",
	"と暗澹",
	"と悲嘆",
	"と悟った",
	"と後悔した",
	"と嫉妬",
	"と苦痛",
	"と恐怖",
	"と不安",
	"と焦った",
	"と憤った",
	"と胸を焦がした",
	"と密かに思った",
	"と思いを馳せた",
	"と反論したくなった",
	"内心焦って",
	"内心恐れて",
	"恐怖に震え",
	"安堵を覚えた",
	"不安を募らせた",
	"動揺を隠せなかった"
];
var PovConsistencyAnalyzer = class {
	knownCharacters = [];
	targetFocalCharacter = null;
	constructor(options) {
		if (options) this.configure(options);
	}
	configure(options) {
		if (options.knownCharacters) this.knownCharacters = options.knownCharacters.map((c) => typeof c === "string" ? {
			name: c,
			aliases: []
		} : c);
		if (options.targetFocalCharacter !== void 0) this.targetFocalCharacter = options.targetFocalCharacter;
	}
	setTargetFocalCharacter(characterName) {
		this.targetFocalCharacter = characterName;
	}
	getTargetFocalCharacter() {
		return this.targetFocalCharacter;
	}
	setKnownCharacters(characters) {
		this.knownCharacters = characters.map((c) => typeof c === "string" ? {
			name: c,
			aliases: []
		} : c);
	}
	/**
	* Analyzes text for character psychological depictions and POV consistency.
	* Skips detailed analysis when IME composition is active to ensure authoring performance.
	*/
	analyze(text, options) {
		if (options?.isComposing) return this.createEmptyResult(this.targetFocalCharacter);
		const cleanText = this.stripAozoraFormatting(text);
		const depictions = this.extractPsychologicalDepictions(cleanText, text);
		const charDepictionsMap = /* @__PURE__ */ new Map();
		for (const d of depictions) {
			const existing = charDepictionsMap.get(d.characterName) || [];
			existing.push(d);
			charDepictionsMap.set(d.characterName, existing);
		}
		const detectedCharNames = Array.from(charDepictionsMap.keys());
		let focalCharacter = this.targetFocalCharacter;
		if (!focalCharacter) {
			if (detectedCharNames.length > 0) focalCharacter = detectedCharNames.reduce((prev, curr) => {
				const prevCount = charDepictionsMap.get(prev)?.length || 0;
				return (charDepictionsMap.get(curr)?.length || 0) > prevCount ? curr : prev;
			});
		}
		const driftCharacters = focalCharacter ? detectedCharNames.filter((name) => name !== focalCharacter) : detectedCharNames.length > 1 ? detectedCharNames.slice(1) : [];
		const hasDrift = driftCharacters.length > 0;
		const diagnostics = [];
		if (hasDrift && focalCharacter) for (const driftChar of driftCharacters) {
			const driftDepictions = charDepictionsMap.get(driftChar) || [];
			for (const dep of driftDepictions) diagnostics.push({
				from: dep.from,
				to: dep.to,
				severity: "warning",
				message: `【視点ブレ警報】視点人物「${focalCharacter}」のシーン内で「${driftChar}」の心理描写（「${dep.marker}」）が混在しています（神の視点ポロリ）。`,
				focalCharacter,
				driftingCharacter: driftChar,
				snippet: dep.textSnippet
			});
		}
		const badge = this.buildBadgeState(focalCharacter, hasDrift, driftCharacters);
		return {
			focalCharacter,
			hasDrift,
			psychologicalDepictions: depictions,
			driftCharacters,
			diagnostics,
			badge
		};
	}
	extractPsychologicalDepictions(cleanText, rawText) {
		const depictions = [];
		const sentences = cleanText.split(/(?<=[。！？\n])/);
		let currentOffset = 0;
		for (const sentence of sentences) {
			if (!sentence.trim()) {
				currentOffset += sentence.length;
				continue;
			}
			for (const marker of PSYCHOLOGICAL_MARKERS) {
				const markerIdx = sentence.indexOf(marker);
				if (markerIdx !== -1) {
					const charName = this.resolveCharacterName(sentence, markerIdx);
					if (charName) {
						const rawFrom = rawText.indexOf(sentence.trim(), Math.max(0, currentOffset - 20));
						const from = rawFrom !== -1 ? rawFrom : currentOffset;
						const to = from + sentence.length;
						depictions.push({
							characterName: charName,
							textSnippet: sentence.trim(),
							from,
							to,
							marker
						});
						break;
					}
				}
			}
			currentOffset += sentence.length;
		}
		return depictions;
	}
	resolveCharacterName(sentence, markerIdx) {
		const textBeforeMarker = sentence.substring(0, markerIdx);
		for (const profile of this.knownCharacters) {
			if (textBeforeMarker.includes(profile.name)) return profile.name;
			if (profile.aliases) {
				for (const alias of profile.aliases) if (textBeforeMarker.includes(alias)) return profile.name;
			}
		}
		const nonCharacterWords = /* @__PURE__ */ new Set([
			"それ",
			"これ",
			"あれ",
			"どれ",
			"ここ",
			"そこ",
			"あそこ",
			"どこ",
			"こと",
			"もの",
			"とき",
			"ところ",
			"ため",
			"わけ",
			"はず",
			"ほう",
			"自分",
			"自身",
			"みんな",
			"すべて",
			"だれ",
			"なに",
			"ほか",
			"一切",
			"世界",
			"時代",
			"最初",
			"最後",
			"今回",
			"現在",
			"過去",
			"未来",
			"様子",
			"気持",
			"気持ち",
			"心",
			"胸",
			"声",
			"姿",
			"顔",
			"目",
			"手",
			"足",
			"神々",
			"人々",
			"誰か",
			"何か",
			"どこか",
			"いつか"
		]);
		const subjectMatch = textBeforeMarker.match(/(?:^|[、。！？\s「『（【《のにおでとへからよりまでもや])([一-龠々]{2,6}|[ァ-ヶー]{2,12}|[a-zA-Z]{2,12}|[ぁ-ん]{2,6})[はが](?:[^はが]*)$/);
		if (subjectMatch) {
			const candidate = subjectMatch[1].replace(/^(?:その|あの|この|彼|彼女|自分)/, "").trim();
			if (candidate.length >= 2 && !nonCharacterWords.has(candidate)) return candidate;
		}
		return null;
	}
	stripAozoraFormatting(text) {
		return text.replace(/｜([^《]+)《[^》]+》/g, "$1").replace(/《《([^》]+)》》/g, "$1").replace(/《[^》]+》/g, "");
	}
	buildBadgeState(focalCharacter, hasDrift, driftCharacters) {
		if (!focalCharacter && !hasDrift) return {
			label: "視点: 客観／未特定",
			focalCharacter: null,
			hasDrift: false,
			driftCharacters: [],
			status: "neutral",
			tooltip: "特定のキャラクターへの心理描写焦点化は検知されていません（客観描写）。",
			badgeHtml: `<span class="pov-badge pov-neutral" data-status="neutral" title="特定の人物への心理描写焦点化なし">👁️ 視点: 客観／未特定</span>`
		};
		if (!hasDrift) return {
			label: `視点: ${focalCharacter}`,
			focalCharacter,
			hasDrift: false,
			driftCharacters: [],
			status: "normal",
			tooltip: `三人称一元視点（${focalCharacter}）として整合しています。`,
			badgeHtml: `<span class="pov-badge pov-normal" data-status="normal" data-focal="${focalCharacter}" title="三人称一元視点: ${focalCharacter}">👁️ 視点: ${focalCharacter}</span>`
		};
		const driftLabel = driftCharacters.join("・");
		const label = `⚠️ 視点ブレ: ${focalCharacter}（${driftLabel}混在）`;
		const tooltip = `視点人物「${focalCharacter}」のシーン内で「${driftLabel}」の心理描写が混在しています（神の視点ブレ）。`;
		return {
			label,
			focalCharacter,
			hasDrift: true,
			driftCharacters,
			status: "warning",
			tooltip,
			badgeHtml: `<span class="pov-badge pov-warning" data-status="warning" data-focal="${focalCharacter}" data-drift="${driftLabel}" title="${tooltip}">⚠️ 視点ブレ: ${focalCharacter}（${driftLabel}混在）</span>`
		};
	}
	createEmptyResult(focalCharacter) {
		return {
			focalCharacter,
			hasDrift: false,
			psychologicalDepictions: [],
			driftCharacters: [],
			diagnostics: [],
			badge: this.buildBadgeState(focalCharacter, false, [])
		};
	}
};
//#endregion
//#region src/core/editor/ForeshadowingEngine.ts
var ForeshadowingEngine = class {
	rawText = "";
	items = /* @__PURE__ */ new Map();
	chapterList = [];
	constructor(text) {
		if (text) this.parseManuscript(text);
	}
	/**
	* Parses manuscript text to extract chapters and foreshadowing tags (@plant, @hint, @resolve).
	*/
	parse(text) {
		return this.parseManuscript(text);
	}
	parseManuscript(text) {
		this.rawText = text;
		this.items.clear();
		this.chapterList = [];
		const lines = text.split("\n");
		let currentChapterId = "ch-1";
		let currentChapterTitle = "第1章";
		let currentOffset = 0;
		this.chapterList.push({
			id: currentChapterId,
			title: currentChapterTitle,
			line: 1
		});
		const chapterRegex = /^(?:#+\s*|第\s*([0-9０-９一二三四五六七八九十百]+)\s*[章話節幕]|Chapter\s*([0-9]+))\s*(.*)/i;
		const tagRegex = /@(plant|hint|resolve)(?:\(\s*([a-zA-Z0-9_-]+)(?:\s*,\s*(?:"([^"]*)"|'([^']*)'|([^)]+)))?\s*\)|:\s*([a-zA-Z0-9_-]+)(?:\s+(?:"([^"]*)"|'([^']*)'|([^\n]+)))?)/gi;
		let chapterCounter = 0;
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			const lineNumber = i + 1;
			const chapMatch = line.match(chapterRegex);
			if (chapMatch) {
				chapterCounter++;
				const chapNum = chapMatch[1] || chapMatch[2] || String(chapterCounter);
				const chapSub = chapMatch[3]?.trim() || "";
				currentChapterId = `ch-${chapNum}`;
				currentChapterTitle = chapSub ? `第${chapNum}章 ${chapSub}` : `第${chapNum}章`;
				if (!this.chapterList.some((c) => c.id === currentChapterId)) this.chapterList.push({
					id: currentChapterId,
					title: currentChapterTitle,
					line: lineNumber
				});
			}
			let match;
			tagRegex.lastIndex = 0;
			while ((match = tagRegex.exec(line)) !== null) {
				const tagType = match[1].toLowerCase();
				const id = match[2] || match[6];
				const cleanDetail = (match[3] || match[4] || match[5] || match[7] || match[8] || match[9] || "").trim();
				if (!id) continue;
				const charOffset = currentOffset + match.index;
				this.processTag({
					type: tagType,
					id,
					title: cleanDetail,
					chapterId: currentChapterId,
					chapterTitle: currentChapterTitle,
					lineNumber,
					charOffset,
					description: cleanDetail
				});
			}
			currentOffset += line.length + 1;
		}
		return Array.from(this.items.values());
	}
	/**
	* Manually adds or updates a foreshadowing tag.
	*/
	processTag(tag) {
		let item = this.items.get(tag.id);
		if (tag.type === "plant") {
			if (!item) {
				const newItem = {
					id: tag.id,
					title: tag.title || tag.id,
					status: "PLANTED",
					plantedChapterId: tag.chapterId,
					plantedChapterTitle: tag.chapterTitle,
					plantedLine: tag.lineNumber,
					plantedOffset: tag.charOffset,
					hints: [],
					description: tag.description
				};
				this.items.set(tag.id, newItem);
			} else {
				item.plantedChapterId = tag.chapterId;
				item.plantedChapterTitle = tag.chapterTitle;
				item.plantedLine = tag.lineNumber;
				item.plantedOffset = tag.charOffset;
				if (tag.title) item.title = tag.title;
				if (tag.description) item.description = tag.description;
			}
		} else if (tag.type === "hint") {
			if (!item) {
				const newItem = {
					id: tag.id,
					title: tag.title || tag.id,
					status: "HINTED",
					plantedChapterId: tag.chapterId,
					plantedChapterTitle: tag.chapterTitle,
					plantedLine: tag.lineNumber,
					plantedOffset: tag.charOffset,
					hints: []
				};
				item = newItem;
				this.items.set(tag.id, newItem);
			}
			item.hints.push({
				chapterId: tag.chapterId,
				chapterTitle: tag.chapterTitle,
				line: tag.lineNumber,
				offset: tag.charOffset,
				description: tag.description
			});
			if (item.status !== "RESOLVED") item.status = "HINTED";
		} else if (tag.type === "resolve") {
			if (!item) {
				const newItem = {
					id: tag.id,
					title: tag.title || tag.id,
					status: "RESOLVED",
					plantedChapterId: tag.chapterId,
					plantedChapterTitle: tag.chapterTitle,
					plantedLine: tag.lineNumber,
					plantedOffset: tag.charOffset,
					hints: []
				};
				item = newItem;
				this.items.set(tag.id, newItem);
			}
			item.status = "RESOLVED";
			item.resolvedChapterId = tag.chapterId;
			item.resolvedChapterTitle = tag.chapterTitle;
			item.resolvedLine = tag.lineNumber;
			item.resolvedOffset = tag.charOffset;
			item.resolvedNote = tag.description;
		}
	}
	/**
	* Set pre-built items directly (e.g. from manifest JSON).
	*/
	setManifestItems(items) {
		this.items.clear();
		for (const item of items) this.items.set(item.id, item);
	}
	getForeshadowings() {
		return Array.from(this.items.values());
	}
	/**
	* Returns list of unresolved foreshadowings (status is PLANTED or HINTED).
	*/
	getUnresolvedForeshadowings() {
		return this.getForeshadowings().filter((item) => item.status !== "RESOLVED");
	}
	/**
	* Aggregates recovery progress chapter by chapter.
	*/
	getChapterProgresses() {
		if (this.chapterList.length === 0) this.chapterList.push({
			id: "ch-1",
			title: "第1章",
			line: 1
		});
		const chapterMap = /* @__PURE__ */ new Map();
		for (const chap of this.chapterList) chapterMap.set(chap.id, {
			chapterId: chap.id,
			chapterTitle: chap.title,
			plantedCount: 0,
			resolvedCount: 0,
			progressPercentage: 100,
			unresolvedCount: 0,
			unresolvedIds: []
		});
		for (const item of this.items.values()) {
			let chapProg = chapterMap.get(item.plantedChapterId);
			if (!chapProg) {
				chapProg = {
					chapterId: item.plantedChapterId,
					chapterTitle: item.plantedChapterTitle || item.plantedChapterId,
					plantedCount: 0,
					resolvedCount: 0,
					progressPercentage: 100,
					unresolvedCount: 0,
					unresolvedIds: []
				};
				chapterMap.set(item.plantedChapterId, chapProg);
			}
			chapProg.plantedCount++;
			if (item.status === "RESOLVED") chapProg.resolvedCount++;
			else {
				chapProg.unresolvedCount++;
				chapProg.unresolvedIds.push(item.id);
			}
		}
		const results = [];
		for (const prog of chapterMap.values()) {
			prog.progressPercentage = prog.plantedCount === 0 ? 100 : Math.round(prog.resolvedCount / prog.plantedCount * 100);
			results.push(prog);
		}
		return results;
	}
	/**
	* Calculates overall foreshadowing progress statistics.
	*/
	getOverallProgress() {
		const all = this.getForeshadowings();
		const totalPlanted = all.length;
		const totalResolved = all.filter((i) => i.status === "RESOLVED").length;
		return {
			totalPlanted,
			totalResolved,
			totalUnresolved: totalPlanted - totalResolved,
			overallProgressPercentage: totalPlanted === 0 ? 100 : Math.round(totalResolved / totalPlanted * 100),
			chapterProgresses: this.getChapterProgresses()
		};
	}
	/**
	* Returns target jump coordinates for a given foreshadowing item.
	*/
	jumpToForeshadowing(id) {
		const item = this.items.get(id);
		if (!item) return null;
		let lineNumber = item.plantedLine;
		let charOffset = item.plantedOffset;
		let chapterId = item.plantedChapterId;
		let chapterTitle = item.plantedChapterTitle;
		let tagType = "plant";
		if (item.hints.length > 0) {
			const lastHint = item.hints[item.hints.length - 1];
			lineNumber = lastHint.line;
			charOffset = lastHint.offset;
			chapterId = lastHint.chapterId;
			chapterTitle = lastHint.chapterTitle;
			tagType = "hint";
		}
		if (item.status === "RESOLVED" && item.resolvedLine !== void 0) {
			lineNumber = item.resolvedLine;
			charOffset = item.resolvedOffset ?? 0;
			chapterId = item.resolvedChapterId ?? chapterId;
			chapterTitle = item.resolvedChapterTitle ?? chapterTitle;
			tagType = "resolve";
		}
		return {
			foreshadowingId: item.id,
			title: item.title,
			chapterId,
			chapterTitle,
			lineNumber,
			charOffset,
			tagType
		};
	}
};
//#endregion
//#region src/core/editor/ForeshadowingDistanceAuditor.ts
/**
* ForeshadowingDistanceAuditor
*
* Audits distance (character count, chapter count, and in-universe elapsed days)
* between foreshadowing placement (@plant) and recovery (@payoff / @resolve).
*
* Identifies:
* - Unresolved / neglected foreshadowings exceeding a character threshold (e.g., 20,000 characters).
* - Premature payoffs recovered too quickly after placement (without sufficient build-up or surprise).
*/
var ForeshadowingDistanceAuditor = class {
	unresolvedCharThreshold;
	prematureCharThreshold;
	chapterDayMap;
	constructor(options = {}) {
		this.unresolvedCharThreshold = options.unresolvedCharThreshold ?? 2e4;
		this.prematureCharThreshold = options.prematureCharThreshold ?? 200;
		this.chapterDayMap = options.chapterDayMap ?? {};
	}
	/**
	* Audits manuscript text for foreshadowing tag distances and diagnostic alerts.
	*/
	auditText(text, options) {
		const unresThresh = options?.unresolvedCharThreshold ?? this.unresolvedCharThreshold;
		const premThresh = options?.prematureCharThreshold ?? this.prematureCharThreshold;
		const dayMap = {
			...this.chapterDayMap,
			...options?.chapterDayMap ?? {}
		};
		const { items, chapters, manuscriptLength, inlineDays } = this.parseManuscriptWithExtendedTags(text);
		const combinedDayMap = { ...dayMap };
		for (const chap of chapters) {
			if (inlineDays[chap.id] !== void 0 && combinedDayMap[chap.id] === void 0) combinedDayMap[chap.id] = inlineDays[chap.id];
			if (chap.title && inlineDays[chap.title] !== void 0 && combinedDayMap[chap.title] === void 0) combinedDayMap[chap.title] = inlineDays[chap.title];
		}
		return this.auditItemsInternal(items, chapters, manuscriptLength, unresThresh, premThresh, combinedDayMap);
	}
	/**
	* Audits pre-parsed foreshadowing items against manuscript structure or chapter list.
	*/
	auditItems(items, manuscriptLength, chapters = [], options) {
		const unresThresh = options?.unresolvedCharThreshold ?? this.unresolvedCharThreshold;
		const premThresh = options?.prematureCharThreshold ?? this.prematureCharThreshold;
		const dayMap = {
			...this.chapterDayMap,
			...options?.chapterDayMap ?? {}
		};
		return this.auditItemsInternal(items, chapters, manuscriptLength, unresThresh, premThresh, dayMap);
	}
	auditItemsInternal(items, chapters, manuscriptLength, unresThresh, premThresh, dayMap) {
		const chapterMap = /* @__PURE__ */ new Map();
		chapters.forEach((c) => chapterMap.set(c.id, c));
		const metricsList = [];
		const diagnosticsList = [];
		let neglectedCount = 0;
		let prematureCount = 0;
		let resolvedCount = 0;
		let unresolvedCount = 0;
		for (const item of items) {
			const isResolved = item.status === "RESOLVED";
			if (isResolved) resolvedCount++;
			else unresolvedCount++;
			const plantOffset = item.plantedOffset;
			const resolveOffset = isResolved && item.resolvedOffset !== void 0 ? item.resolvedOffset : manuscriptLength;
			const charDistance = Math.max(0, resolveOffset - plantOffset);
			const plantChapIndex = this.getChapterIndex(item.plantedChapterId, chapters);
			const resolveChapIndex = isResolved && item.resolvedChapterId ? this.getChapterIndex(item.resolvedChapterId, chapters) : chapters.length > 0 ? chapters.length - 1 : plantChapIndex;
			const chapterDistance = Math.abs(resolveChapIndex - plantChapIndex);
			const plantDay = dayMap[item.plantedChapterId] ?? dayMap[item.plantedChapterTitle];
			const resolveDay = isResolved && item.resolvedChapterId ? dayMap[item.resolvedChapterId] ?? (item.resolvedChapterTitle ? dayMap[item.resolvedChapterTitle] : void 0) : void 0;
			let daysElapsed;
			if (plantDay !== void 0 && resolveDay !== void 0) daysElapsed = Math.max(0, resolveDay - plantDay);
			const isUnresolvedAlert = !isResolved && charDistance >= unresThresh;
			const isPrematureWarning = isResolved && charDistance < premThresh;
			if (isUnresolvedAlert) neglectedCount++;
			if (isPrematureWarning) prematureCount++;
			const metric = {
				id: item.id,
				title: item.title,
				status: item.status,
				plantedChapterId: item.plantedChapterId,
				plantedChapterTitle: item.plantedChapterTitle,
				plantedOffset: item.plantedOffset,
				plantedLine: item.plantedLine,
				plantedDay: plantDay,
				resolvedChapterId: item.resolvedChapterId,
				resolvedChapterTitle: item.resolvedChapterTitle,
				resolvedOffset: item.resolvedOffset,
				resolvedLine: item.resolvedLine,
				resolvedDay: resolveDay,
				charDistance,
				chapterDistance,
				daysElapsed,
				isUnresolvedAlert,
				isPrematureWarning
			};
			metricsList.push(metric);
			if (isUnresolvedAlert) diagnosticsList.push({
				id: `diag-unresolved-${item.id}`,
				foreshadowingId: item.id,
				title: item.title,
				type: "UNRESOLVED_NEGLECTED",
				severity: "warning",
				message: `未回収伏線「${item.title}」: 設置から${charDistance.toLocaleString()}文字経過していますが回収されていません（閾値: ${unresThresh.toLocaleString()}文字）。`,
				charDistance,
				chapterDistance,
				daysElapsed,
				plantedOffset: item.plantedOffset
			});
			else if (isPrematureWarning) diagnosticsList.push({
				id: `diag-premature-${item.id}`,
				foreshadowingId: item.id,
				title: item.title,
				type: "PREMATURE_PAYOFF",
				severity: "warning",
				message: `回収が早すぎる伏線「${item.title}」: 設置からわずか${charDistance.toLocaleString()}文字（閾値: ${premThresh.toLocaleString()}文字）で回収されており、驚きやサスペンスの醸成が不足している可能性があります。`,
				charDistance,
				chapterDistance,
				daysElapsed,
				plantedOffset: item.plantedOffset,
				resolvedOffset: item.resolvedOffset
			});
		}
		return {
			totalCount: items.length,
			resolvedCount,
			unresolvedCount,
			neglectedCount,
			prematureCount,
			metrics: metricsList,
			diagnostics: diagnosticsList
		};
	}
	getChapterIndex(chapId, chapters) {
		const idx = chapters.findIndex((c) => c.id === chapId || c.title === chapId);
		if (idx !== -1) return idx;
		const match = chapId.match(/ch-?(\d+)/i);
		if (match) return parseInt(match[1], 10) - 1;
		return 0;
	}
	/**
	* Extended manuscript parsing supporting @plant, @payoff, @resolve, @hint, and @day tags.
	*/
	parseManuscriptWithExtendedTags(text) {
		const engine = new ForeshadowingEngine();
		const normalizedText = text.replace(/@payoff(?=\(|:|\b)/gi, "@resolve");
		const items = engine.parse(normalizedText);
		const lines = text.split("\n");
		const chapters = [];
		const inlineDays = {};
		let currentChapterId = "ch-1";
		let currentChapterTitle = "第1章";
		let currentOffset = 0;
		let chapterCounter = 0;
		const chapterRegex = /^(?:#+\s*|第\s*([0-9０-９一二三四五六七八九十百]+)\s*[章話節幕]|Chapter\s*([0-9]+))\s*(.*)/i;
		const dayRegex = /@day\((\d+)\)/i;
		chapters.push({
			id: currentChapterId,
			title: currentChapterTitle,
			index: 0,
			line: 1,
			startOffset: 0
		});
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			const lineNumber = i + 1;
			const dayMatch = line.match(dayRegex);
			if (dayMatch) {
				const dayVal = parseInt(dayMatch[1], 10);
				inlineDays[currentChapterId] = dayVal;
				inlineDays[currentChapterTitle] = dayVal;
			}
			const chapMatch = line.match(chapterRegex);
			if (chapMatch) {
				chapterCounter++;
				const chapNum = chapMatch[1] || chapMatch[2] || String(chapterCounter);
				const chapSub = chapMatch[3]?.trim() || "";
				currentChapterId = `ch-${chapNum}`;
				currentChapterTitle = chapSub ? `第${chapNum}章 ${chapSub}` : `第${chapNum}章`;
				if (!chapters.some((c) => c.id === currentChapterId)) {
					const chapInfo = {
						id: currentChapterId,
						title: currentChapterTitle,
						index: chapters.length,
						line: lineNumber,
						startOffset: currentOffset
					};
					chapters.push(chapInfo);
					if (dayMatch) {
						inlineDays[currentChapterId] = parseInt(dayMatch[1], 10);
						inlineDays[currentChapterTitle] = parseInt(dayMatch[1], 10);
					}
				}
			}
			currentOffset += line.length + 1;
		}
		return {
			items,
			chapters,
			manuscriptLength: text.length,
			inlineDays
		};
	}
};
//#endregion
//#region src/core/nlp/SentenceEndingCadenceCalculator.ts
var SentenceEndingCadenceCalculator = class SentenceEndingCadenceCalculator {
	static DEFAULT_THRESHOLD = 3;
	/**
	* Strip Aozora Bunko markup before sentence processing.
	*/
	static stripAozoraMarkup(text) {
		return text.replace(/｜([^《\r\n]+)《[^》\r\n]+》/g, "$1").replace(/([\u4E00-\u9FFF\u3400-\u4DBF\uF900-\uFAFF]+)《[^》\r\n]+》/g, "$1").replace(/《《([^》\r\n]+)》》/g, "$1").replace(/［＃「([^」\r\n]+)」に傍点］/g, "$1").replace(/〔[^〕\r\n]+〕/g, "");
	}
	/**
	* Clean sentence text by removing trailing punctuation and quotes/brackets.
	*/
	static cleanSentence(rawSentence) {
		const isDialogue = rawSentence.startsWith("「") || rawSentence.startsWith("『");
		return {
			cleanText: rawSentence.replace(/[。！？!?…―\s」』）\)"'”]+$/g, "").replace(/^[「『（\("'“]+/g, "").trim(),
			isDialogue
		};
	}
	/**
	* Detect if sentence ends with past tense or declarative state ending (た / だ).
	*/
	static detectEnding(sentenceText) {
		const { cleanText } = this.cleanSentence(sentenceText);
		if (!cleanText) return {
			ending: "",
			isPastTense: false
		};
		const lastChar = cleanText.slice(-1);
		return {
			ending: lastChar,
			isPastTense: lastChar === "た" || lastChar === "だ"
		};
	}
	/**
	* Split input text into individual sentences with offset mappings.
	*/
	static splitSentences(text) {
		const strippedText = this.stripAozoraMarkup(text);
		const sentences = [];
		const delimiterRegex = /([。！？!?\n]+)/g;
		let match;
		let lastIndex = 0;
		let sentenceIndex = 0;
		const pushSentence = (rawSeg, startOffset, endOffset) => {
			const trimmed = rawSeg.trim();
			if (!trimmed) return;
			const { cleanText, isDialogue } = this.cleanSentence(trimmed);
			if (!cleanText) return;
			const { ending, isPastTense } = this.detectEnding(trimmed);
			sentences.push({
				index: sentenceIndex++,
				text: trimmed,
				cleanText,
				ending,
				isPastTense,
				isDialogue,
				startOffset,
				endOffset
			});
		};
		while ((match = delimiterRegex.exec(strippedText)) !== null) {
			const segEnd = match.index + match[0].length;
			pushSentence(strippedText.slice(lastIndex, segEnd), lastIndex, segEnd);
			lastIndex = segEnd;
		}
		if (lastIndex < strippedText.length) pushSentence(strippedText.slice(lastIndex), lastIndex, strippedText.length);
		return sentences;
	}
	/**
	* Analyze text for sentence ending cadence and monotony score.
	*/
	analyze(text, options = {}) {
		const threshold = options.threshold ?? SentenceEndingCadenceCalculator.DEFAULT_THRESHOLD;
		const ignoreDialogue = options.ignoreDialogue ?? false;
		const allSentences = SentenceEndingCadenceCalculator.splitSentences(text);
		const sentences = ignoreDialogue ? allSentences.filter((s) => !s.isDialogue) : allSentences;
		const totalSentences = sentences.length;
		let pastTenseCount = 0;
		let currentRunSentences = [];
		let maxConsecutivePastTense = 0;
		const runs = [];
		for (let i = 0; i < sentences.length; i++) {
			const s = sentences[i];
			if (s.isPastTense) {
				pastTenseCount++;
				currentRunSentences.push(s);
			} else {
				if (currentRunSentences.length >= threshold) runs.push({
					startIndex: currentRunSentences[0].index,
					endIndex: currentRunSentences[currentRunSentences.length - 1].index,
					length: currentRunSentences.length,
					sentences: [...currentRunSentences]
				});
				if (currentRunSentences.length > maxConsecutivePastTense) maxConsecutivePastTense = currentRunSentences.length;
				currentRunSentences = [];
			}
		}
		if (currentRunSentences.length >= threshold) runs.push({
			startIndex: currentRunSentences[0].index,
			endIndex: currentRunSentences[currentRunSentences.length - 1].index,
			length: currentRunSentences.length,
			sentences: [...currentRunSentences]
		});
		if (currentRunSentences.length > maxConsecutivePastTense) maxConsecutivePastTense = currentRunSentences.length;
		let rawPenalty = 0;
		for (const run of runs) if (run.length === 4) rawPenalty += 25;
		else if (run.length === 5) rawPenalty += 40;
		else rawPenalty += 50 + (run.length - 6) * 15;
		const monotonyPenalty = Math.min(100, Math.round(rawPenalty));
		const cadenceScore = Math.max(0, 100 - monotonyPenalty);
		const pastTenseRatio = totalSentences > 0 ? Number((pastTenseCount / totalSentences).toFixed(2)) : 0;
		const advice = [];
		if (runs.length === 0) advice.push({
			level: "info",
			message: "文末表現のテンポは良好です。",
			suggestion: "「た/だ」の4連続以上の単調な重複は見られません。リズム豊かな文章が維持されています。"
		});
		else runs.forEach((run, idx) => {
			const startNum = run.startIndex + 1;
			const endNum = run.endIndex + 1;
			const level = run.length >= 6 ? "error" : "warning";
			advice.push({
				level,
				runIndex: idx,
				message: `第${startNum}句〜第${endNum}句で「た/だ」の文末表現が${run.length}連続しています。`,
				suggestion: `【改善提案】体言止め（名詞止め）、進行形（〜している/〜ていた）、体感・情景描写や対話文を挟むことで文章のテンポがより良くなります。`
			});
		});
		return {
			totalSentences,
			pastTenseCount,
			pastTenseRatio,
			maxConsecutivePastTense,
			monotonyPenalty,
			cadenceScore,
			runs,
			advice,
			sentences
		};
	}
};
//#endregion
//#region src/core/nlp/TaigenRhythmEngine.ts
var TaigenRhythmEngine = class TaigenRhythmEngine {
	/**
	* Helper to strip Aozora ruby markup (｜親文字《るび》 -> 親文字)
	* and accent/emphasis markers (《《傍点》》 -> 傍点) while preserving plain text length roughly for morphological checks.
	*/
	static stripAozoraMarkup(text) {
		return text.replace(/｜([^《]+)《[^》]+》/g, "$1").replace(/([一-龠a-zA-Z0-9]+)《[^》]+》/g, "$1").replace(/《《([^》]+)》》/g, "$1").replace(/［＃[^］]+］/g, "");
	}
	/**
	* Static helper to analyze text directly without manual instantiation.
	*/
	static analyze(text) {
		return new TaigenRhythmEngine().analyze(text);
	}
	/**
	* Splits text into individual sentences with character range offsets.
	*/
	parseSentences(text) {
		const sentences = [];
		if (!text || text.trim().length === 0) return sentences;
		const delimiterRegex = /([。！？!?\n\r]+)/g;
		let match;
		let currentStart = 0;
		let sentenceIndex = 0;
		while ((match = delimiterRegex.exec(text)) !== null) {
			const sentenceEnd = match.index + match[0].length;
			const rawText = text.substring(currentStart, sentenceEnd);
			if (rawText.trim().length > 0) {
				const token = this.analyzeSentence(sentenceIndex++, rawText, currentStart, sentenceEnd);
				sentences.push(token);
			}
			currentStart = sentenceEnd;
		}
		if (currentStart < text.length) {
			const remainingText = text.substring(currentStart);
			if (remainingText.trim().length > 0) {
				const token = this.analyzeSentence(sentenceIndex++, remainingText, currentStart, text.length);
				sentences.push(token);
			}
		}
		return sentences;
	}
	/**
	* Analyzes an individual sentence token for ending syntax and subject.
	*/
	analyzeSentence(index, rawText, from, to) {
		const cleanText = TaigenRhythmEngine.stripAozoraMarkup(rawText);
		const stripped = cleanText.replace(/[。！？!?\n\r」』）”"'\s　]+$/g, "").replace(/^[「『（“"'　\s]+/g, "");
		const { isTaigenDome, endingWord } = this.checkTaigenDome(stripped);
		return {
			index,
			from,
			to,
			rawText,
			cleanText,
			isTaigenDome,
			endingWord,
			subject: this.extractSubject(stripped)
		};
	}
	/**
	* Determines whether the stripped sentence ends with a noun (体言止め).
	*/
	checkTaigenDome(strippedText) {
		if (!strippedText || strippedText.length === 0) return { isTaigenDome: false };
		for (const suffix of [
			"だ",
			"である",
			"です",
			"でした",
			"だった",
			"ます",
			"ました",
			"ませぬ",
			"する",
			"した",
			"ない",
			"なかった",
			"いる",
			"いた",
			"ある",
			"あった",
			"れる",
			"られる",
			"せる",
			"させる",
			"た",
			"て",
			"で",
			"な",
			"に",
			"を",
			"が",
			"は",
			"から",
			"より",
			"へ",
			"まで",
			"と",
			"や",
			"ね",
			"よ",
			"わ",
			"ぞ",
			"ぜ",
			"さ",
			"か",
			"かい",
			"かしら",
			"けっけ",
			"かな",
			"のだ",
			"んだ",
			"み合わす",
			"けり",
			"たり",
			"なり",
			"ごとし",
			"ぬ",
			"ん"
		]) if (strippedText.endsWith(suffix)) return { isTaigenDome: false };
		const endsWithNounEx = [
			"満月",
			"街並み",
			"影",
			"刀",
			"姿",
			"光",
			"声",
			"息",
			"心",
			"風",
			"雨",
			"空",
			"海",
			"山",
			"町",
			"城",
			"砦",
			"剣",
			"石",
			"神",
			"王",
			"敵",
			"友",
			"彼",
			"彼女",
			"自分",
			"静寂",
			"気配",
			"足音",
			"選択",
			"決意",
			"場所",
			"瞬間",
			"記憶",
			"言葉",
			"眼差し",
			"まなざし",
			"誓い",
			"願い",
			"祈り",
			"微笑み",
			"佇まい",
			"響き",
			"香り",
			"陰り",
			"輝き",
			"思い",
			"装い",
			"兆し",
			"彩り",
			"憩い",
			"味わい",
			"目覚め",
			"揺らめき"
		].find((ex) => strippedText.endsWith(ex));
		if (endsWithNounEx) return {
			isTaigenDome: true,
			endingWord: endsWithNounEx
		};
		if (/[きぎしちにひみりえげせてねへめれ]た$/.test(strippedText) || /[かいさたたなはまらあいうえおかきくけこ]った$/.test(strippedText) || /[いきしちにひみり]つ$/.test(strippedText) || /[うくぐすつぬふぶむゆる]こと$/.test(strippedText) === false && /[うくぐすつぬふぶむゆる]$/.test(strippedText)) return { isTaigenDome: false };
		const lastChar = strippedText.slice(-1);
		const isKanji = /[\u4e00-\u9faf]/.test(lastChar);
		const isKatakana = /[\u30a0-\u30ff]/.test(lastChar);
		const isEnglish = /[a-zA-Z0-9]/.test(lastChar);
		const isHiraganaNoun = [
			"こと",
			"もの",
			"姿",
			"顔",
			"手",
			"時",
			"声",
			"影",
			"息",
			"夢",
			"風",
			"雨",
			"空",
			"海",
			"山",
			"町",
			"城",
			"砦",
			"剣",
			"石",
			"神",
			"王",
			"敵",
			"友",
			"彼",
			"彼女",
			"自分",
			"街並み",
			"あかり",
			"ひかり",
			"眼差し",
			"まなざし",
			"誓い",
			"願い",
			"祈り",
			"微笑み",
			"佇まい",
			"響き",
			"香り",
			"陰り",
			"輝き",
			"思い"
		].some((hn) => strippedText.endsWith(hn));
		if (isKanji || isKatakana || isEnglish || isHiraganaNoun) return {
			isTaigenDome: true,
			endingWord: strippedText.slice(-Math.min(strippedText.length, 6))
		};
		return { isTaigenDome: false };
	}
	/**
	* Extracts topic/nominative subject phrase from sentence if present (e.g. 「彼は」「太郎は」「将軍が」).
	*/
	extractSubject(text) {
		if (!text) return void 0;
		const match = /^([^\s　、。！？!？「『（]+?(?:は|が))/.exec(text);
		if (match) return match[1];
	}
	/**
	* Main analysis entry point: analyzes manuscript text for taigen-dome patterns and subject repetitions.
	*/
	analyze(text) {
		const sentences = this.parseSentences(text);
		const taigenDomeMatches = [];
		const duplicateSubjectMatches = [];
		let currentStreak = [];
		for (let i = 0; i < sentences.length; i++) {
			const s = sentences[i];
			if (s.isTaigenDome) currentStreak.push(s);
			else {
				if (currentStreak.length >= 3) taigenDomeMatches.push(this.createTaigenDomeMatch(currentStreak));
				currentStreak = [];
			}
		}
		if (currentStreak.length >= 3) taigenDomeMatches.push(this.createTaigenDomeMatch(currentStreak));
		for (let i = 1; i < sentences.length; i++) {
			const prev = sentences[i - 1];
			const curr = sentences[i];
			if (curr.subject && prev.subject && curr.subject === prev.subject) {
				const match = this.createDuplicateSubjectMatch(curr, prev);
				duplicateSubjectMatches.push(match);
			}
		}
		const taigenDomeCount = sentences.filter((s) => s.isTaigenDome).length;
		return {
			sentences,
			taigenDomeMatches,
			duplicateSubjectMatches,
			summary: {
				totalSentences: sentences.length,
				taigenDomeCount,
				consecutiveTaigenDomeMatches: taigenDomeMatches.length,
				duplicateSubjectMatches: duplicateSubjectMatches.length
			}
		};
	}
	createTaigenDomeMatch(streak) {
		const count = streak.length;
		return {
			type: "consecutive-taigen-dome",
			count,
			sentenceIndices: streak.map((s) => s.index),
			sentences: streak.map((s) => s.rawText.trim()),
			from: streak[0].from,
			to: streak[streak.length - 1].to,
			message: `${count}文連続で体言止め（名詞修了）になっています。リズムの単調さを避けるため文末表現の分散を検討してください。`
		};
	}
	createDuplicateSubjectMatch(curr, prev) {
		const subject = curr.subject;
		const subjectNoun = subject.replace(/(は|发|が)$/, "");
		const relativeSubjectIndex = curr.rawText.indexOf(subject);
		const from = relativeSubjectIndex >= 0 ? curr.from + relativeSubjectIndex : curr.from;
		const to = from + subject.length;
		const suggestions = [{
			type: "omit",
			replacement: "",
			description: `主語「${subject}」を削除（省略）して文脈の流れをスムーズにする`
		}];
		if ([
			"彼",
			"彼女",
			"私",
			"僕",
			"俺",
			"自分",
			"彼等",
			"私達"
		].includes(subjectNoun)) suggestions.push({
			type: "rephrase",
			replacement: "その男は",
			description: `代名詞「${subject}」を固有名詞または「その人物は」等に言い換える`
		});
		else suggestions.push({
			type: "pronoun",
			replacement: subject.endsWith("が") ? "彼が" : "彼は",
			description: `固有名詞「${subject}」を代名詞（「${subject.endsWith("发") || subject.endsWith("が") ? "彼が" : "彼は"}」等）に置き換える`
		});
		return {
			type: "duplicate-subject",
			subject,
			sentenceIndex: curr.index,
			from,
			to,
			message: `直前の文（第${prev.index + 1}文）と同じ主語「${subject}」が連続して使用されています。`,
			suggestions
		};
	}
};
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/identity.js
var require_identity = /* @__PURE__ */ __commonJSMin(((exports) => {
	var ALIAS = Symbol.for("yaml.alias");
	var DOC = Symbol.for("yaml.document");
	var MAP = Symbol.for("yaml.map");
	var PAIR = Symbol.for("yaml.pair");
	var SCALAR = Symbol.for("yaml.scalar");
	var SEQ = Symbol.for("yaml.seq");
	var NODE_TYPE = Symbol.for("yaml.node.type");
	var isAlias = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === ALIAS;
	var isDocument = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === DOC;
	var isMap = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === MAP;
	var isPair = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === PAIR;
	var isScalar = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SCALAR;
	var isSeq = (node) => !!node && typeof node === "object" && node[NODE_TYPE] === SEQ;
	function isCollection(node) {
		if (node && typeof node === "object") switch (node[NODE_TYPE]) {
			case MAP:
			case SEQ: return true;
		}
		return false;
	}
	function isNode(node) {
		if (node && typeof node === "object") switch (node[NODE_TYPE]) {
			case ALIAS:
			case MAP:
			case SCALAR:
			case SEQ: return true;
		}
		return false;
	}
	var hasAnchor = (node) => (isScalar(node) || isCollection(node)) && !!node.anchor;
	exports.ALIAS = ALIAS;
	exports.DOC = DOC;
	exports.MAP = MAP;
	exports.NODE_TYPE = NODE_TYPE;
	exports.PAIR = PAIR;
	exports.SCALAR = SCALAR;
	exports.SEQ = SEQ;
	exports.hasAnchor = hasAnchor;
	exports.isAlias = isAlias;
	exports.isCollection = isCollection;
	exports.isDocument = isDocument;
	exports.isMap = isMap;
	exports.isNode = isNode;
	exports.isPair = isPair;
	exports.isScalar = isScalar;
	exports.isSeq = isSeq;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/visit.js
var require_visit = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var BREAK = Symbol("break visit");
	var SKIP = Symbol("skip children");
	var REMOVE = Symbol("remove node");
	/**
	* Apply a visitor to an AST node or document.
	*
	* Walks through the tree (depth-first) starting from `node`, calling a
	* `visitor` function with three arguments:
	*   - `key`: For sequence values and map `Pair`, the node's index in the
	*     collection. Within a `Pair`, `'key'` or `'value'`, correspondingly.
	*     `null` for the root node.
	*   - `node`: The current node.
	*   - `path`: The ancestry of the current node.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this node, continue with next
	*     sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current node, then continue with the next one
	*   - `Node`: Replace the current node, then continue by visiting it
	*   - `number`: While iterating the items of a sequence or map, set the index
	*     of the next step. This is useful especially if the index of the current
	*     node has changed.
	*
	* If `visitor` is a single function, it will be called with all values
	* encountered in the tree, including e.g. `null` values. Alternatively,
	* separate visitor functions may be defined for each `Map`, `Pair`, `Seq`,
	* `Alias` and `Scalar` node. To define the same visitor function for more than
	* one node type, use the `Collection` (map and seq), `Value` (map, seq & scalar)
	* and `Node` (alias, map, seq & scalar) targets. Of all these, only the most
	* specific defined one will be used for each node.
	*/
	function visit(node, visitor) {
		const visitor_ = initVisitor(visitor);
		if (identity.isDocument(node)) {
			if (visit_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE) node.contents = null;
		} else visit_(null, node, visitor_, Object.freeze([]));
	}
	/** Terminate visit traversal completely */
	visit.BREAK = BREAK;
	/** Do not visit the children of the current node */
	visit.SKIP = SKIP;
	/** Remove the current node */
	visit.REMOVE = REMOVE;
	function visit_(key, node, visitor, path) {
		const ctrl = callVisitor(key, node, visitor, path);
		if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
			replaceNode(key, path, ctrl);
			return visit_(key, ctrl, visitor, path);
		}
		if (typeof ctrl !== "symbol") {
			if (identity.isCollection(node)) {
				path = Object.freeze(path.concat(node));
				for (let i = 0; i < node.items.length; ++i) {
					const ci = visit_(i, node.items[i], visitor, path);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						node.items.splice(i, 1);
						i -= 1;
					}
				}
			} else if (identity.isPair(node)) {
				path = Object.freeze(path.concat(node));
				const ck = visit_("key", node.key, visitor, path);
				if (ck === BREAK) return BREAK;
				else if (ck === REMOVE) node.key = null;
				const cv = visit_("value", node.value, visitor, path);
				if (cv === BREAK) return BREAK;
				else if (cv === REMOVE) node.value = null;
			}
		}
		return ctrl;
	}
	/**
	* Apply an async visitor to an AST node or document.
	*
	* Walks through the tree (depth-first) starting from `node`, calling a
	* `visitor` function with three arguments:
	*   - `key`: For sequence values and map `Pair`, the node's index in the
	*     collection. Within a `Pair`, `'key'` or `'value'`, correspondingly.
	*     `null` for the root node.
	*   - `node`: The current node.
	*   - `path`: The ancestry of the current node.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `Promise`: Must resolve to one of the following values
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this node, continue with next
	*     sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current node, then continue with the next one
	*   - `Node`: Replace the current node, then continue by visiting it
	*   - `number`: While iterating the items of a sequence or map, set the index
	*     of the next step. This is useful especially if the index of the current
	*     node has changed.
	*
	* If `visitor` is a single function, it will be called with all values
	* encountered in the tree, including e.g. `null` values. Alternatively,
	* separate visitor functions may be defined for each `Map`, `Pair`, `Seq`,
	* `Alias` and `Scalar` node. To define the same visitor function for more than
	* one node type, use the `Collection` (map and seq), `Value` (map, seq & scalar)
	* and `Node` (alias, map, seq & scalar) targets. Of all these, only the most
	* specific defined one will be used for each node.
	*/
	async function visitAsync(node, visitor) {
		const visitor_ = initVisitor(visitor);
		if (identity.isDocument(node)) {
			if (await visitAsync_(null, node.contents, visitor_, Object.freeze([node])) === REMOVE) node.contents = null;
		} else await visitAsync_(null, node, visitor_, Object.freeze([]));
	}
	/** Terminate visit traversal completely */
	visitAsync.BREAK = BREAK;
	/** Do not visit the children of the current node */
	visitAsync.SKIP = SKIP;
	/** Remove the current node */
	visitAsync.REMOVE = REMOVE;
	async function visitAsync_(key, node, visitor, path) {
		const ctrl = await callVisitor(key, node, visitor, path);
		if (identity.isNode(ctrl) || identity.isPair(ctrl)) {
			replaceNode(key, path, ctrl);
			return visitAsync_(key, ctrl, visitor, path);
		}
		if (typeof ctrl !== "symbol") {
			if (identity.isCollection(node)) {
				path = Object.freeze(path.concat(node));
				for (let i = 0; i < node.items.length; ++i) {
					const ci = await visitAsync_(i, node.items[i], visitor, path);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						node.items.splice(i, 1);
						i -= 1;
					}
				}
			} else if (identity.isPair(node)) {
				path = Object.freeze(path.concat(node));
				const ck = await visitAsync_("key", node.key, visitor, path);
				if (ck === BREAK) return BREAK;
				else if (ck === REMOVE) node.key = null;
				const cv = await visitAsync_("value", node.value, visitor, path);
				if (cv === BREAK) return BREAK;
				else if (cv === REMOVE) node.value = null;
			}
		}
		return ctrl;
	}
	function initVisitor(visitor) {
		if (typeof visitor === "object" && (visitor.Collection || visitor.Node || visitor.Value)) return Object.assign({
			Alias: visitor.Node,
			Map: visitor.Node,
			Scalar: visitor.Node,
			Seq: visitor.Node
		}, visitor.Value && {
			Map: visitor.Value,
			Scalar: visitor.Value,
			Seq: visitor.Value
		}, visitor.Collection && {
			Map: visitor.Collection,
			Seq: visitor.Collection
		}, visitor);
		return visitor;
	}
	function callVisitor(key, node, visitor, path) {
		if (typeof visitor === "function") return visitor(key, node, path);
		if (identity.isMap(node)) return visitor.Map?.(key, node, path);
		if (identity.isSeq(node)) return visitor.Seq?.(key, node, path);
		if (identity.isPair(node)) return visitor.Pair?.(key, node, path);
		if (identity.isScalar(node)) return visitor.Scalar?.(key, node, path);
		if (identity.isAlias(node)) return visitor.Alias?.(key, node, path);
	}
	function replaceNode(key, path, node) {
		const parent = path[path.length - 1];
		if (identity.isCollection(parent)) parent.items[key] = node;
		else if (identity.isPair(parent)) {
			if (key === "key") parent.key = node;
			else parent.value = node;
		} else if (identity.isDocument(parent)) parent.contents = node;
		else {
			const pt = identity.isAlias(parent) ? "alias" : "scalar";
			throw new Error(`Cannot replace node with ${pt} parent`);
		}
	}
	exports.visit = visit;
	exports.visitAsync = visitAsync;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/directives.js
var require_directives = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var visit = require_visit();
	var escapeChars = {
		"!": "%21",
		",": "%2C",
		"[": "%5B",
		"]": "%5D",
		"{": "%7B",
		"}": "%7D"
	};
	var escapeTagName = (tn) => tn.replace(/[!,[\]{}]/g, (ch) => escapeChars[ch]);
	var Directives = class Directives {
		constructor(yaml, tags) {
			/**
			* The directives-end/doc-start marker `---`. If `null`, a marker may still be
			* included in the document's stringified representation.
			*/
			this.docStart = null;
			/** The doc-end marker `...`.  */
			this.docEnd = false;
			this.yaml = Object.assign({}, Directives.defaultYaml, yaml);
			this.tags = Object.assign({}, Directives.defaultTags, tags);
		}
		clone() {
			const copy = new Directives(this.yaml, this.tags);
			copy.docStart = this.docStart;
			return copy;
		}
		/**
		* During parsing, get a Directives instance for the current document and
		* update the stream state according to the current version's spec.
		*/
		atDocument() {
			const res = new Directives(this.yaml, this.tags);
			switch (this.yaml.version) {
				case "1.1":
					this.atNextDocument = true;
					break;
				case "1.2":
					this.atNextDocument = false;
					this.yaml = {
						explicit: Directives.defaultYaml.explicit,
						version: "1.2"
					};
					this.tags = Object.assign({}, Directives.defaultTags);
			}
			return res;
		}
		/**
		* @param onError - May be called even if the action was successful
		* @returns `true` on success
		*/
		add(line, onError) {
			if (this.atNextDocument) {
				this.yaml = {
					explicit: Directives.defaultYaml.explicit,
					version: "1.1"
				};
				this.tags = Object.assign({}, Directives.defaultTags);
				this.atNextDocument = false;
			}
			const parts = line.trim().split(/[ \t]+/);
			const name = parts.shift();
			switch (name) {
				case "%TAG": {
					if (parts.length !== 2) {
						onError(0, "%TAG directive should contain exactly two parts");
						if (parts.length < 2) return false;
					}
					const [handle, prefix] = parts;
					this.tags[handle] = prefix;
					return true;
				}
				case "%YAML": {
					this.yaml.explicit = true;
					if (parts.length !== 1) {
						onError(0, "%YAML directive should contain exactly one part");
						return false;
					}
					const [version] = parts;
					if (version === "1.1" || version === "1.2") {
						this.yaml.version = version;
						return true;
					} else {
						const isValid = /^\d+\.\d+$/.test(version);
						onError(6, `Unsupported YAML version ${version}`, isValid);
						return false;
					}
				}
				default:
					onError(0, `Unknown directive ${name}`, true);
					return false;
			}
		}
		/**
		* Resolves a tag, matching handles to those defined in %TAG directives.
		*
		* @returns Resolved tag, which may also be the non-specific tag `'!'` or a
		*   `'!local'` tag, or `null` if unresolvable.
		*/
		tagName(source, onError) {
			if (source === "!") return "!";
			if (source[0] !== "!") {
				onError(`Not a valid tag: ${source}`);
				return null;
			}
			if (source[1] === "<") {
				const verbatim = source.slice(2, -1);
				if (verbatim === "!" || verbatim === "!!") {
					onError(`Verbatim tags aren't resolved, so ${source} is invalid.`);
					return null;
				}
				if (source[source.length - 1] !== ">") onError("Verbatim tags must end with a >");
				return verbatim;
			}
			const [, handle, suffix] = source.match(/^(.*!)([^!]*)$/s);
			if (!suffix) onError(`The ${source} tag has no suffix`);
			const prefix = this.tags[handle];
			if (prefix) try {
				return prefix + decodeURIComponent(suffix);
			} catch (error) {
				onError(String(error));
				return null;
			}
			if (handle === "!") return source;
			onError(`Could not resolve tag: ${source}`);
			return null;
		}
		/**
		* Given a fully resolved tag, returns its printable string form,
		* taking into account current tag prefixes and defaults.
		*/
		tagString(tag) {
			for (const [handle, prefix] of Object.entries(this.tags)) if (tag.startsWith(prefix)) return handle + escapeTagName(tag.substring(prefix.length));
			return tag[0] === "!" ? tag : `!<${tag}>`;
		}
		toString(doc) {
			const lines = this.yaml.explicit ? [`%YAML ${this.yaml.version || "1.2"}`] : [];
			const tagEntries = Object.entries(this.tags);
			let tagNames;
			if (doc && tagEntries.length > 0 && identity.isNode(doc.contents)) {
				const tags = {};
				visit.visit(doc.contents, (_key, node) => {
					if (identity.isNode(node) && node.tag) tags[node.tag] = true;
				});
				tagNames = Object.keys(tags);
			} else tagNames = [];
			for (const [handle, prefix] of tagEntries) {
				if (handle === "!!" && prefix === "tag:yaml.org,2002:") continue;
				if (!doc || tagNames.some((tn) => tn.startsWith(prefix))) lines.push(`%TAG ${handle} ${prefix}`);
			}
			return lines.join("\n");
		}
	};
	Directives.defaultYaml = {
		explicit: false,
		version: "1.2"
	};
	Directives.defaultTags = { "!!": "tag:yaml.org,2002:" };
	exports.Directives = Directives;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/anchors.js
var require_anchors = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var visit = require_visit();
	/**
	* Verify that the input string is a valid anchor.
	*
	* Will throw on errors.
	*/
	function anchorIsValid(anchor) {
		if (/[\x00-\x19\s,[\]{}]/.test(anchor)) {
			const msg = `Anchor must not contain whitespace or control characters: ${JSON.stringify(anchor)}`;
			throw new Error(msg);
		}
		return true;
	}
	function anchorNames(root) {
		const anchors = /* @__PURE__ */ new Set();
		visit.visit(root, { Value(_key, node) {
			if (node.anchor) anchors.add(node.anchor);
		} });
		return anchors;
	}
	/** Find a new anchor name with the given `prefix` and a one-indexed suffix. */
	function findNewAnchor(prefix, exclude) {
		for (let i = 1;; ++i) {
			const name = `${prefix}${i}`;
			if (!exclude.has(name)) return name;
		}
	}
	function createNodeAnchors(doc, prefix) {
		const aliasObjects = [];
		const sourceObjects = /* @__PURE__ */ new Map();
		let prevAnchors = null;
		return {
			onAnchor: (source) => {
				aliasObjects.push(source);
				prevAnchors ?? (prevAnchors = anchorNames(doc));
				const anchor = findNewAnchor(prefix, prevAnchors);
				prevAnchors.add(anchor);
				return anchor;
			},
			/**
			* With circular references, the source node is only resolved after all
			* of its child nodes are. This is why anchors are set only after all of
			* the nodes have been created.
			*/
			setAnchors: () => {
				for (const source of aliasObjects) {
					const ref = sourceObjects.get(source);
					if (typeof ref === "object" && ref.anchor && (identity.isScalar(ref.node) || identity.isCollection(ref.node))) ref.node.anchor = ref.anchor;
					else {
						const error = /* @__PURE__ */ new Error("Failed to resolve repeated object (this should not happen)");
						error.source = source;
						throw error;
					}
				}
			},
			sourceObjects
		};
	}
	exports.anchorIsValid = anchorIsValid;
	exports.anchorNames = anchorNames;
	exports.createNodeAnchors = createNodeAnchors;
	exports.findNewAnchor = findNewAnchor;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/applyReviver.js
var require_applyReviver = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Applies the JSON.parse reviver algorithm as defined in the ECMA-262 spec,
	* in section 24.5.1.1 "Runtime Semantics: InternalizeJSONProperty" of the
	* 2021 edition: https://tc39.es/ecma262/#sec-json.parse
	*
	* Includes extensions for handling Map and Set objects.
	*/
	function applyReviver(reviver, obj, key, val) {
		if (val && typeof val === "object") {
			if (Array.isArray(val)) for (let i = 0, len = val.length; i < len; ++i) {
				const v0 = val[i];
				const v1 = applyReviver(reviver, val, String(i), v0);
				if (v1 === void 0) delete val[i];
				else if (v1 !== v0) val[i] = v1;
			}
			else if (val instanceof Map) for (const k of Array.from(val.keys())) {
				const v0 = val.get(k);
				const v1 = applyReviver(reviver, val, k, v0);
				if (v1 === void 0) val.delete(k);
				else if (v1 !== v0) val.set(k, v1);
			}
			else if (val instanceof Set) for (const v0 of Array.from(val)) {
				const v1 = applyReviver(reviver, val, v0, v0);
				if (v1 === void 0) val.delete(v0);
				else if (v1 !== v0) {
					val.delete(v0);
					val.add(v1);
				}
			}
			else for (const [k, v0] of Object.entries(val)) {
				const v1 = applyReviver(reviver, val, k, v0);
				if (v1 === void 0) delete val[k];
				else if (v1 !== v0) val[k] = v1;
			}
		}
		return reviver.call(obj, key, val);
	}
	exports.applyReviver = applyReviver;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/toJS.js
var require_toJS = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	/**
	* Recursively convert any node or its contents to native JavaScript
	*
	* @param value - The input value
	* @param arg - If `value` defines a `toJSON()` method, use this
	*   as its first argument
	* @param ctx - Conversion context, originally set in Document#toJS(). If
	*   `{ keep: true }` is not set, output should be suitable for JSON
	*   stringification.
	*/
	function toJS(value, arg, ctx) {
		if (Array.isArray(value)) return value.map((v, i) => toJS(v, String(i), ctx));
		if (value && typeof value.toJSON === "function") {
			if (!ctx || !identity.hasAnchor(value)) return value.toJSON(arg, ctx);
			const data = {
				aliasCount: 0,
				count: 1,
				res: void 0
			};
			ctx.anchors.set(value, data);
			ctx.onCreate = (res) => {
				data.res = res;
				delete ctx.onCreate;
			};
			const res = value.toJSON(arg, ctx);
			if (ctx.onCreate) ctx.onCreate(res);
			return res;
		}
		if (typeof value === "bigint" && !ctx?.keep) return Number(value);
		return value;
	}
	exports.toJS = toJS;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Node.js
var require_Node = /* @__PURE__ */ __commonJSMin(((exports) => {
	var applyReviver = require_applyReviver();
	var identity = require_identity();
	var toJS = require_toJS();
	var NodeBase = class {
		constructor(type) {
			Object.defineProperty(this, identity.NODE_TYPE, { value: type });
		}
		/** Create a copy of this node.  */
		clone() {
			const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/** A plain JavaScript representation of this node. */
		toJS(doc, { mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
			if (!identity.isDocument(doc)) throw new TypeError("A document argument is required");
			const ctx = {
				anchors: /* @__PURE__ */ new Map(),
				doc,
				keep: true,
				mapAsMap: mapAsMap === true,
				mapKeyWarned: false,
				maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
			};
			const res = toJS.toJS(this, "", ctx);
			if (typeof onAnchor === "function") for (const { count, res } of ctx.anchors.values()) onAnchor(res, count);
			return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
		}
	};
	exports.NodeBase = NodeBase;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Alias.js
var require_Alias = /* @__PURE__ */ __commonJSMin(((exports) => {
	var anchors = require_anchors();
	var visit = require_visit();
	var identity = require_identity();
	var Node = require_Node();
	var toJS = require_toJS();
	var Alias = class extends Node.NodeBase {
		constructor(source) {
			super(identity.ALIAS);
			this.source = source;
			Object.defineProperty(this, "tag", { set() {
				throw new Error("Alias nodes cannot have tags");
			} });
		}
		/**
		* Resolve the value of this alias within `doc`, finding the last
		* instance of the `source` anchor before this node.
		*/
		resolve(doc, ctx) {
			if (ctx?.maxAliasCount === 0) throw new ReferenceError("Alias resolution is disabled");
			let nodes;
			if (ctx?.aliasResolveCache) nodes = ctx.aliasResolveCache;
			else {
				nodes = [];
				visit.visit(doc, { Node: (_key, node) => {
					if (identity.isAlias(node) || identity.hasAnchor(node)) nodes.push(node);
				} });
				if (ctx) ctx.aliasResolveCache = nodes;
			}
			let found = void 0;
			for (const node of nodes) {
				if (node === this) break;
				if (node.anchor === this.source) found = node;
			}
			if (found && ctx) {
				const { anchors, doc, maxAliasCount } = ctx;
				let data = anchors.get(found);
				if (!data) {
					toJS.toJS(found, null, ctx);
					data = anchors.get(found);
				}
				/* istanbul ignore if */
				if (data?.res === void 0) throw new ReferenceError("This should not happen: Alias anchor was not resolved?");
				if (maxAliasCount >= 0) {
					data.count += 1;
					if (data.aliasCount === 0) data.aliasCount = getAliasCount(doc, found, anchors);
					if (data.count * data.aliasCount > maxAliasCount) throw new ReferenceError("Excessive alias count indicates a resource exhaustion attack");
				}
			}
			return found;
		}
		toJSON(_arg, ctx) {
			if (!ctx) return { source: this.source };
			const source = this.resolve(ctx.doc, ctx);
			if (!source) {
				const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
				throw new ReferenceError(msg);
			}
			return ctx.anchors.get(source).res;
		}
		toString(ctx, _onComment, _onChompKeep) {
			const src = `*${this.source}`;
			if (ctx) {
				anchors.anchorIsValid(this.source);
				if (ctx.options.verifyAliasOrder && !ctx.anchors.has(this.source)) {
					const msg = `Unresolved alias (the anchor must be set before the alias): ${this.source}`;
					throw new Error(msg);
				}
				if (ctx.implicitKey) return `${src} `;
			}
			return src;
		}
	};
	function getAliasCount(doc, node, anchors) {
		if (identity.isAlias(node)) {
			const source = node.resolve(doc);
			const anchor = anchors && source && anchors.get(source);
			return anchor ? anchor.count * anchor.aliasCount : 0;
		} else if (identity.isCollection(node)) {
			let count = 0;
			for (const item of node.items) {
				const c = getAliasCount(doc, item, anchors);
				if (c > count) count = c;
			}
			return count;
		} else if (identity.isPair(node)) {
			const kc = getAliasCount(doc, node.key, anchors);
			const vc = getAliasCount(doc, node.value, anchors);
			return Math.max(kc, vc);
		}
		return 1;
	}
	exports.Alias = Alias;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Scalar.js
var require_Scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Node = require_Node();
	var toJS = require_toJS();
	var isScalarValue = (value) => !value || typeof value !== "function" && typeof value !== "object";
	var Scalar = class extends Node.NodeBase {
		constructor(value) {
			super(identity.SCALAR);
			this.value = value;
		}
		toJSON(arg, ctx) {
			return ctx?.keep ? this.value : toJS.toJS(this.value, arg, ctx);
		}
		toString() {
			return String(this.value);
		}
	};
	Scalar.BLOCK_FOLDED = "BLOCK_FOLDED";
	Scalar.BLOCK_LITERAL = "BLOCK_LITERAL";
	Scalar.PLAIN = "PLAIN";
	Scalar.QUOTE_DOUBLE = "QUOTE_DOUBLE";
	Scalar.QUOTE_SINGLE = "QUOTE_SINGLE";
	exports.Scalar = Scalar;
	exports.isScalarValue = isScalarValue;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/createNode.js
var require_createNode = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var identity = require_identity();
	var Scalar = require_Scalar();
	var defaultTagPrefix = "tag:yaml.org,2002:";
	function findTagObject(value, tagName, tags) {
		if (tagName) {
			const match = tags.filter((t) => t.tag === tagName);
			const tagObj = match.find((t) => !t.format) ?? match[0];
			if (!tagObj) throw new Error(`Tag ${tagName} not found`);
			return tagObj;
		}
		return tags.find((t) => t.identify?.(value) && !t.format);
	}
	function createNode(value, tagName, ctx) {
		if (identity.isDocument(value)) value = value.contents;
		if (identity.isNode(value)) return value;
		if (identity.isPair(value)) {
			const map = ctx.schema[identity.MAP].createNode?.(ctx.schema, null, ctx);
			map.items.push(value);
			return map;
		}
		if (value instanceof String || value instanceof Number || value instanceof Boolean || typeof BigInt !== "undefined" && value instanceof BigInt) value = value.valueOf();
		const { aliasDuplicateObjects, onAnchor, onTagObj, schema, sourceObjects } = ctx;
		let ref = void 0;
		if (aliasDuplicateObjects && value && typeof value === "object") {
			ref = sourceObjects.get(value);
			if (ref) {
				ref.anchor ?? (ref.anchor = onAnchor(value));
				return new Alias.Alias(ref.anchor);
			} else {
				ref = {
					anchor: null,
					node: null
				};
				sourceObjects.set(value, ref);
			}
		}
		if (tagName?.startsWith("!!")) tagName = defaultTagPrefix + tagName.slice(2);
		let tagObj = findTagObject(value, tagName, schema.tags);
		if (!tagObj) {
			if (value && typeof value.toJSON === "function") value = value.toJSON();
			if (!value || typeof value !== "object") {
				const node = new Scalar.Scalar(value);
				if (ref) ref.node = node;
				return node;
			}
			tagObj = value instanceof Map ? schema[identity.MAP] : Symbol.iterator in Object(value) ? schema[identity.SEQ] : schema[identity.MAP];
		}
		if (onTagObj) {
			onTagObj(tagObj);
			delete ctx.onTagObj;
		}
		const node = tagObj?.createNode ? tagObj.createNode(ctx.schema, value, ctx) : typeof tagObj?.nodeClass?.from === "function" ? tagObj.nodeClass.from(ctx.schema, value, ctx) : new Scalar.Scalar(value);
		if (tagName) node.tag = tagName;
		else if (!tagObj.default) node.tag = tagObj.tag;
		if (ref) ref.node = node;
		return node;
	}
	exports.createNode = createNode;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Collection.js
var require_Collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var identity = require_identity();
	var Node = require_Node();
	function collectionFromPath(schema, path, value) {
		let v = value;
		for (let i = path.length - 1; i >= 0; --i) {
			const k = path[i];
			if (typeof k === "number" && Number.isInteger(k) && k >= 0) {
				const a = [];
				a[k] = v;
				v = a;
			} else v = /* @__PURE__ */ new Map([[k, v]]);
		}
		return createNode.createNode(v, void 0, {
			aliasDuplicateObjects: false,
			keepUndefined: false,
			onAnchor: () => {
				throw new Error("This should not happen, please report a bug.");
			},
			schema,
			sourceObjects: /* @__PURE__ */ new Map()
		});
	}
	var isEmptyPath = (path) => path == null || typeof path === "object" && !!path[Symbol.iterator]().next().done;
	var Collection = class extends Node.NodeBase {
		constructor(type, schema) {
			super(type);
			Object.defineProperty(this, "schema", {
				value: schema,
				configurable: true,
				enumerable: false,
				writable: true
			});
		}
		/**
		* Create a copy of this collection.
		*
		* @param schema - If defined, overwrites the original's schema
		*/
		clone(schema) {
			const copy = Object.create(Object.getPrototypeOf(this), Object.getOwnPropertyDescriptors(this));
			if (schema) copy.schema = schema;
			copy.items = copy.items.map((it) => identity.isNode(it) || identity.isPair(it) ? it.clone(schema) : it);
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/**
		* Adds a value to the collection. For `!!map` and `!!omap` the value must
		* be a Pair instance or a `{ key, value }` object, which may not have a key
		* that already exists in the map.
		*/
		addIn(path, value) {
			if (isEmptyPath(path)) this.add(value);
			else {
				const [key, ...rest] = path;
				const node = this.get(key, true);
				if (identity.isCollection(node)) node.addIn(rest, value);
				else if (node === void 0 && this.schema) this.set(key, collectionFromPath(this.schema, rest, value));
				else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
			}
		}
		/**
		* Removes a value from the collection.
		* @returns `true` if the item was found and removed.
		*/
		deleteIn(path) {
			const [key, ...rest] = path;
			if (rest.length === 0) return this.delete(key);
			const node = this.get(key, true);
			if (identity.isCollection(node)) return node.deleteIn(rest);
			else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
		}
		/**
		* Returns item at `key`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		getIn(path, keepScalar) {
			const [key, ...rest] = path;
			const node = this.get(key, true);
			if (rest.length === 0) return !keepScalar && identity.isScalar(node) ? node.value : node;
			else return identity.isCollection(node) ? node.getIn(rest, keepScalar) : void 0;
		}
		hasAllNullValues(allowScalar) {
			return this.items.every((node) => {
				if (!identity.isPair(node)) return false;
				const n = node.value;
				return n == null || allowScalar && identity.isScalar(n) && n.value == null && !n.commentBefore && !n.comment && !n.tag;
			});
		}
		/**
		* Checks if the collection includes a value with the key `key`.
		*/
		hasIn(path) {
			const [key, ...rest] = path;
			if (rest.length === 0) return this.has(key);
			const node = this.get(key, true);
			return identity.isCollection(node) ? node.hasIn(rest) : false;
		}
		/**
		* Sets a value in this collection. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		setIn(path, value) {
			const [key, ...rest] = path;
			if (rest.length === 0) this.set(key, value);
			else {
				const node = this.get(key, true);
				if (identity.isCollection(node)) node.setIn(rest, value);
				else if (node === void 0 && this.schema) this.set(key, collectionFromPath(this.schema, rest, value));
				else throw new Error(`Expected YAML collection at ${key}. Remaining path: ${rest}`);
			}
		}
	};
	exports.Collection = Collection;
	exports.collectionFromPath = collectionFromPath;
	exports.isEmptyPath = isEmptyPath;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyComment.js
var require_stringifyComment = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Stringifies a comment.
	*
	* Empty comment lines are left empty,
	* lines consisting of a single space are replaced by `#`,
	* and all other lines are prefixed with a `#`.
	*/
	var stringifyComment = (str) => str.replace(/^(?!$)(?: $)?/gm, "#");
	function indentComment(comment, indent) {
		if (/^\n+$/.test(comment)) return comment.substring(1);
		return indent ? comment.replace(/^(?! *$)/gm, indent) : comment;
	}
	var lineComment = (str, indent, comment) => str.endsWith("\n") ? indentComment(comment, indent) : comment.includes("\n") ? "\n" + indentComment(comment, indent) : (str.endsWith(" ") ? "" : " ") + comment;
	exports.indentComment = indentComment;
	exports.lineComment = lineComment;
	exports.stringifyComment = stringifyComment;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/foldFlowLines.js
var require_foldFlowLines = /* @__PURE__ */ __commonJSMin(((exports) => {
	var FOLD_FLOW = "flow";
	var FOLD_BLOCK = "block";
	var FOLD_QUOTED = "quoted";
	/**
	* Tries to keep input at up to `lineWidth` characters, splitting only on spaces
	* not followed by newlines or spaces unless `mode` is `'quoted'`. Lines are
	* terminated with `\n` and started with `indent`.
	*/
	function foldFlowLines(text, indent, mode = "flow", { indentAtStart, lineWidth = 80, minContentWidth = 20, onFold, onOverflow } = {}) {
		if (!lineWidth || lineWidth < 0) return text;
		if (lineWidth < minContentWidth) minContentWidth = 0;
		const endStep = Math.max(1 + minContentWidth, 1 + lineWidth - indent.length);
		if (text.length <= endStep) return text;
		const folds = [];
		const escapedFolds = {};
		let end = lineWidth - indent.length;
		if (typeof indentAtStart === "number") {
			if (indentAtStart > lineWidth - Math.max(2, minContentWidth)) folds.push(0);
			else end = lineWidth - indentAtStart;
		}
		let split = void 0;
		let prev = void 0;
		let overflow = false;
		let i = -1;
		let escStart = -1;
		let escEnd = -1;
		if (mode === FOLD_BLOCK) {
			i = consumeMoreIndentedLines(text, i, indent.length);
			if (i !== -1) end = i + endStep;
		}
		for (let ch; ch = text[i += 1];) {
			if (mode === FOLD_QUOTED && ch === "\\") {
				escStart = i;
				switch (text[i + 1]) {
					case "x":
						i += 3;
						break;
					case "u":
						i += 5;
						break;
					case "U":
						i += 9;
						break;
					default: i += 1;
				}
				escEnd = i;
			}
			if (ch === "\n") {
				if (mode === FOLD_BLOCK) i = consumeMoreIndentedLines(text, i, indent.length);
				end = i + indent.length + endStep;
				split = void 0;
			} else {
				if (ch === " " && prev && prev !== " " && prev !== "\n" && prev !== "	") {
					const next = text[i + 1];
					if (next && next !== " " && next !== "\n" && next !== "	") split = i;
				}
				if (i >= end) {
					if (split) {
						folds.push(split);
						end = split + endStep;
						split = void 0;
					} else if (mode === FOLD_QUOTED) {
						while (prev === " " || prev === "	") {
							prev = ch;
							ch = text[i += 1];
							overflow = true;
						}
						const j = i > escEnd + 1 ? i - 2 : escStart - 1;
						if (escapedFolds[j]) return text;
						folds.push(j);
						escapedFolds[j] = true;
						end = j + endStep;
						split = void 0;
					} else overflow = true;
				}
			}
			prev = ch;
		}
		if (overflow && onOverflow) onOverflow();
		if (folds.length === 0) return text;
		if (onFold) onFold();
		let res = text.slice(0, folds[0]);
		for (let i = 0; i < folds.length; ++i) {
			const fold = folds[i];
			const end = folds[i + 1] || text.length;
			if (fold === 0) res = `\n${indent}${text.slice(0, end)}`;
			else {
				if (mode === FOLD_QUOTED && escapedFolds[fold]) res += `${text[fold]}\\`;
				res += `\n${indent}${text.slice(fold + 1, end)}`;
			}
		}
		return res;
	}
	/**
	* Presumes `i + 1` is at the start of a line
	* @returns index of last newline in more-indented block
	*/
	function consumeMoreIndentedLines(text, i, indent) {
		let end = i;
		let start = i + 1;
		let ch = text[start];
		while (ch === " " || ch === "	") if (i < start + indent) ch = text[++i];
		else {
			do
				ch = text[++i];
			while (ch && ch !== "\n");
			end = i;
			start = i + 1;
			ch = text[start];
		}
		return end;
	}
	exports.FOLD_BLOCK = FOLD_BLOCK;
	exports.FOLD_FLOW = FOLD_FLOW;
	exports.FOLD_QUOTED = FOLD_QUOTED;
	exports.foldFlowLines = foldFlowLines;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyString.js
var require_stringifyString = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var foldFlowLines = require_foldFlowLines();
	var getFoldOptions = (ctx, isBlock) => ({
		indentAtStart: isBlock ? ctx.indent.length : ctx.indentAtStart,
		lineWidth: ctx.options.lineWidth,
		minContentWidth: ctx.options.minContentWidth
	});
	var containsDocumentMarker = (str) => /^(%|---|\.\.\.)/m.test(str);
	function lineLengthOverLimit(str, lineWidth, indentLength) {
		if (!lineWidth || lineWidth < 0) return false;
		const limit = lineWidth - indentLength;
		const strLen = str.length;
		if (strLen <= limit) return false;
		for (let i = 0, start = 0; i < strLen; ++i) if (str[i] === "\n") {
			if (i - start > limit) return true;
			start = i + 1;
			if (strLen - start <= limit) return false;
		}
		return true;
	}
	function doubleQuotedString(value, ctx) {
		const json = JSON.stringify(value);
		if (ctx.options.doubleQuotedAsJSON) return json;
		const { implicitKey } = ctx;
		const minMultiLineLength = ctx.options.doubleQuotedMinMultiLineLength;
		const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
		let str = "";
		let start = 0;
		for (let i = 0, ch = json[i]; ch; ch = json[++i]) {
			if (ch === " " && json[i + 1] === "\\" && json[i + 2] === "n") {
				str += json.slice(start, i) + "\\ ";
				i += 1;
				start = i;
				ch = "\\";
			}
			if (ch === "\\") switch (json[i + 1]) {
				case "u":
					{
						str += json.slice(start, i);
						const code = json.substr(i + 2, 4);
						switch (code) {
							case "0000":
								str += "\\0";
								break;
							case "0007":
								str += "\\a";
								break;
							case "000b":
								str += "\\v";
								break;
							case "001b":
								str += "\\e";
								break;
							case "0085":
								str += "\\N";
								break;
							case "00a0":
								str += "\\_";
								break;
							case "2028":
								str += "\\L";
								break;
							case "2029":
								str += "\\P";
								break;
							default: if (code.substr(0, 2) === "00") str += "\\x" + code.substr(2);
							else str += json.substr(i, 6);
						}
						i += 5;
						start = i + 1;
					}
					break;
				case "n":
					if (implicitKey || json[i + 2] === "\"" || json.length < minMultiLineLength) i += 1;
					else {
						str += json.slice(start, i) + "\n\n";
						while (json[i + 2] === "\\" && json[i + 3] === "n" && json[i + 4] !== "\"") {
							str += "\n";
							i += 2;
						}
						str += indent;
						if (json[i + 2] === " ") str += "\\";
						i += 1;
						start = i + 1;
					}
					break;
				default: i += 1;
			}
		}
		str = start ? str + json.slice(start) : json;
		return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_QUOTED, getFoldOptions(ctx, false));
	}
	function singleQuotedString(value, ctx) {
		if (ctx.options.singleQuote === false || ctx.implicitKey && value.includes("\n") || /[ \t]\n|\n[ \t]/.test(value)) return doubleQuotedString(value, ctx);
		const indent = ctx.indent || (containsDocumentMarker(value) ? "  " : "");
		const res = "'" + value.replace(/'/g, "''").replace(/\n+/g, `$&\n${indent}`) + "'";
		return ctx.implicitKey ? res : foldFlowLines.foldFlowLines(res, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
	}
	function quotedString(value, ctx) {
		const { singleQuote } = ctx.options;
		let qs;
		if (singleQuote === false) qs = doubleQuotedString;
		else {
			const hasDouble = value.includes("\"");
			const hasSingle = value.includes("'");
			if (hasDouble && !hasSingle) qs = singleQuotedString;
			else if (hasSingle && !hasDouble) qs = doubleQuotedString;
			else qs = singleQuote ? singleQuotedString : doubleQuotedString;
		}
		return qs(value, ctx);
	}
	var blockEndNewlines;
	try {
		blockEndNewlines = /* @__PURE__ */ new RegExp("(^|(?<!\n))\n+(?!\n|$)", "g");
	} catch {
		blockEndNewlines = /\n+(?!\n|$)/g;
	}
	function blockString({ comment, type, value }, ctx, onComment, onChompKeep) {
		const { blockQuote, commentString, lineWidth } = ctx.options;
		if (!blockQuote || /\n[\t ]+$/.test(value)) return quotedString(value, ctx);
		const indent = ctx.indent || (ctx.forceBlockIndent || containsDocumentMarker(value) ? "  " : "");
		const literal = blockQuote === "literal" ? true : blockQuote === "folded" || type === Scalar.Scalar.BLOCK_FOLDED ? false : type === Scalar.Scalar.BLOCK_LITERAL ? true : !lineLengthOverLimit(value, lineWidth, indent.length);
		if (!value) return literal ? "|\n" : ">\n";
		let chomp;
		let endStart;
		for (endStart = value.length; endStart > 0; --endStart) {
			const ch = value[endStart - 1];
			if (ch !== "\n" && ch !== "	" && ch !== " ") break;
		}
		let end = value.substring(endStart);
		const endNlPos = end.indexOf("\n");
		if (endNlPos === -1) chomp = "-";
		else if (value === end || endNlPos !== end.length - 1) {
			chomp = "+";
			if (onChompKeep) onChompKeep();
		} else chomp = "";
		if (end) {
			value = value.slice(0, -end.length);
			if (end[end.length - 1] === "\n") end = end.slice(0, -1);
			end = end.replace(blockEndNewlines, `$&${indent}`);
		}
		let startWithSpace = false;
		let startEnd;
		let startNlPos = -1;
		for (startEnd = 0; startEnd < value.length; ++startEnd) {
			const ch = value[startEnd];
			if (ch === " ") startWithSpace = true;
			else if (ch === "\n") startNlPos = startEnd;
			else break;
		}
		let start = value.substring(0, startNlPos < startEnd ? startNlPos + 1 : startEnd);
		if (start) {
			value = value.substring(start.length);
			start = start.replace(/\n+/g, `$&${indent}`);
		}
		let header = (startWithSpace ? indent ? "2" : "1" : "") + chomp;
		if (comment) {
			header += " " + commentString(comment.replace(/ ?[\r\n]+/g, " "));
			if (onComment) onComment();
		}
		if (!literal) {
			const foldedValue = value.replace(/\n+/g, "\n$&").replace(/(?:^|\n)([\t ].*)(?:([\n\t ]*)\n(?![\n\t ]))?/g, "$1$2").replace(/\n+/g, `$&${indent}`);
			let literalFallback = false;
			const foldOptions = getFoldOptions(ctx, true);
			if (blockQuote !== "folded" && type !== Scalar.Scalar.BLOCK_FOLDED) foldOptions.onOverflow = () => {
				literalFallback = true;
			};
			const body = foldFlowLines.foldFlowLines(`${start}${foldedValue}${end}`, indent, foldFlowLines.FOLD_BLOCK, foldOptions);
			if (!literalFallback) return `>${header}\n${indent}${body}`;
		}
		value = value.replace(/\n+/g, `$&${indent}`);
		return `|${header}\n${indent}${start}${value}${end}`;
	}
	function plainString(item, ctx, onComment, onChompKeep) {
		const { type, value } = item;
		const { actualString, implicitKey, indent, indentStep, inFlow } = ctx;
		if (implicitKey && value.includes("\n") || inFlow && /[[\]{},]/.test(value)) return quotedString(value, ctx);
		if (/^[\n\t ,[\]{}#&*!|>'"%@`]|^[?-]$|^[?-][ \t]|[\n:][ \t]|[ \t]\n|[\n\t ]#|[\n\t :]$/.test(value)) return implicitKey || inFlow || !value.includes("\n") ? quotedString(value, ctx) : blockString(item, ctx, onComment, onChompKeep);
		if (!implicitKey && !inFlow && type !== Scalar.Scalar.PLAIN && value.includes("\n")) return blockString(item, ctx, onComment, onChompKeep);
		if (containsDocumentMarker(value)) {
			if (indent === "") {
				ctx.forceBlockIndent = true;
				return blockString(item, ctx, onComment, onChompKeep);
			} else if (implicitKey && indent === indentStep) return quotedString(value, ctx);
		}
		const str = value.replace(/\n+/g, `$&\n${indent}`);
		if (actualString) {
			const test = (tag) => tag.default && tag.tag !== "tag:yaml.org,2002:str" && tag.test?.test(str);
			const { compat, tags } = ctx.doc.schema;
			if (tags.some(test) || compat?.some(test)) return quotedString(value, ctx);
		}
		return implicitKey ? str : foldFlowLines.foldFlowLines(str, indent, foldFlowLines.FOLD_FLOW, getFoldOptions(ctx, false));
	}
	function stringifyString(item, ctx, onComment, onChompKeep) {
		const { implicitKey, inFlow } = ctx;
		const ss = typeof item.value === "string" ? item : Object.assign({}, item, { value: String(item.value) });
		let { type } = item;
		if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
			if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\u{D800}-\u{DFFF}]/u.test(ss.value)) type = Scalar.Scalar.QUOTE_DOUBLE;
		}
		const _stringify = (_type) => {
			switch (_type) {
				case Scalar.Scalar.BLOCK_FOLDED:
				case Scalar.Scalar.BLOCK_LITERAL: return implicitKey || inFlow ? quotedString(ss.value, ctx) : blockString(ss, ctx, onComment, onChompKeep);
				case Scalar.Scalar.QUOTE_DOUBLE: return doubleQuotedString(ss.value, ctx);
				case Scalar.Scalar.QUOTE_SINGLE: return singleQuotedString(ss.value, ctx);
				case Scalar.Scalar.PLAIN: return plainString(ss, ctx, onComment, onChompKeep);
				default: return null;
			}
		};
		let res = _stringify(type);
		if (res === null) {
			const { defaultKeyType, defaultStringType } = ctx.options;
			const t = implicitKey && defaultKeyType || defaultStringType;
			res = _stringify(t);
			if (res === null) throw new Error(`Unsupported default string type ${t}`);
		}
		return res;
	}
	exports.stringifyString = stringifyString;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringify.js
var require_stringify = /* @__PURE__ */ __commonJSMin(((exports) => {
	var anchors = require_anchors();
	var identity = require_identity();
	var stringifyComment = require_stringifyComment();
	var stringifyString = require_stringifyString();
	function createStringifyContext(doc, options) {
		const opt = Object.assign({
			blockQuote: true,
			commentString: stringifyComment.stringifyComment,
			defaultKeyType: null,
			defaultStringType: "PLAIN",
			directives: null,
			doubleQuotedAsJSON: false,
			doubleQuotedMinMultiLineLength: 40,
			falseStr: "false",
			flowCollectionPadding: true,
			indentSeq: true,
			lineWidth: 80,
			minContentWidth: 20,
			nullStr: "null",
			simpleKeys: false,
			singleQuote: null,
			trailingComma: false,
			trueStr: "true",
			verifyAliasOrder: true
		}, doc.schema.toStringOptions, options);
		let inFlow;
		switch (opt.collectionStyle) {
			case "block":
				inFlow = false;
				break;
			case "flow":
				inFlow = true;
				break;
			default: inFlow = null;
		}
		return {
			anchors: /* @__PURE__ */ new Set(),
			doc,
			flowCollectionPadding: opt.flowCollectionPadding ? " " : "",
			indent: "",
			indentStep: typeof opt.indent === "number" ? " ".repeat(opt.indent) : "  ",
			inFlow,
			options: opt
		};
	}
	function getTagObject(tags, item) {
		if (item.tag) {
			const match = tags.filter((t) => t.tag === item.tag);
			if (match.length > 0) return match.find((t) => t.format === item.format) ?? match[0];
		}
		let tagObj = void 0;
		let obj;
		if (identity.isScalar(item)) {
			obj = item.value;
			let match = tags.filter((t) => t.identify?.(obj));
			if (match.length > 1) {
				const testMatch = match.filter((t) => t.test);
				if (testMatch.length > 0) match = testMatch;
			}
			tagObj = match.find((t) => t.format === item.format) ?? match.find((t) => !t.format);
		} else {
			obj = item;
			tagObj = tags.find((t) => t.nodeClass && obj instanceof t.nodeClass);
		}
		if (!tagObj) {
			const name = obj?.constructor?.name ?? (obj === null ? "null" : typeof obj);
			throw new Error(`Tag not resolved for ${name} value`);
		}
		return tagObj;
	}
	function stringifyProps(node, tagObj, { anchors: anchors$1, doc }) {
		if (!doc.directives) return "";
		const props = [];
		const anchor = (identity.isScalar(node) || identity.isCollection(node)) && node.anchor;
		if (anchor && anchors.anchorIsValid(anchor)) {
			anchors$1.add(anchor);
			props.push(`&${anchor}`);
		}
		const tag = node.tag ?? (tagObj.default ? null : tagObj.tag);
		if (tag) props.push(doc.directives.tagString(tag));
		return props.join(" ");
	}
	function stringify(item, ctx, onComment, onChompKeep) {
		if (identity.isPair(item)) return item.toString(ctx, onComment, onChompKeep);
		if (identity.isAlias(item)) {
			if (ctx.doc.directives) return item.toString(ctx);
			if (ctx.resolvedAliases?.has(item)) throw new TypeError(`Cannot stringify circular structure without alias nodes`);
			else {
				if (ctx.resolvedAliases) ctx.resolvedAliases.add(item);
				else ctx.resolvedAliases = /* @__PURE__ */ new Set([item]);
				item = item.resolve(ctx.doc);
			}
		}
		let tagObj = void 0;
		const node = identity.isNode(item) ? item : ctx.doc.createNode(item, { onTagObj: (o) => tagObj = o });
		tagObj ?? (tagObj = getTagObject(ctx.doc.schema.tags, node));
		const props = stringifyProps(node, tagObj, ctx);
		if (props.length > 0) ctx.indentAtStart = (ctx.indentAtStart ?? 0) + props.length + 1;
		const str = typeof tagObj.stringify === "function" ? tagObj.stringify(node, ctx, onComment, onChompKeep) : identity.isScalar(node) ? stringifyString.stringifyString(node, ctx, onComment, onChompKeep) : node.toString(ctx, onComment, onChompKeep);
		if (!props) return str;
		return identity.isScalar(node) || str[0] === "{" || str[0] === "[" ? `${props} ${str}` : `${props}\n${ctx.indent}${str}`;
	}
	exports.createStringifyContext = createStringifyContext;
	exports.stringify = stringify;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyPair.js
var require_stringifyPair = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyPair({ key, value }, ctx, onComment, onChompKeep) {
		const { allNullValues, doc, indent, indentStep, options: { commentString, indentSeq, simpleKeys } } = ctx;
		let keyComment = identity.isNode(key) && key.comment || null;
		if (simpleKeys) {
			if (keyComment) throw new Error("With simple keys, key nodes cannot have comments");
			if (identity.isCollection(key) || !identity.isNode(key) && typeof key === "object") throw new Error("With simple keys, collection cannot be used as a key value");
		}
		let explicitKey = !simpleKeys && (!key || keyComment && value == null && !ctx.inFlow || identity.isCollection(key) || (identity.isScalar(key) ? key.type === Scalar.Scalar.BLOCK_FOLDED || key.type === Scalar.Scalar.BLOCK_LITERAL : typeof key === "object"));
		ctx = Object.assign({}, ctx, {
			allNullValues: false,
			implicitKey: !explicitKey && (simpleKeys || !allNullValues),
			indent: indent + indentStep
		});
		let keyCommentDone = false;
		let chompKeep = false;
		let str = stringify.stringify(key, ctx, () => keyCommentDone = true, () => chompKeep = true);
		if (!explicitKey && !ctx.inFlow && str.length > 1024) {
			if (simpleKeys) throw new Error("With simple keys, single line scalar must not span more than 1024 characters");
			explicitKey = true;
		}
		if (ctx.inFlow) {
			if (allNullValues || value == null) {
				if (keyCommentDone && onComment) onComment();
				return str === "" ? "?" : explicitKey ? `? ${str}` : str;
			}
		} else if (allNullValues && !simpleKeys || value == null && explicitKey) {
			str = `? ${str}`;
			if (keyComment && !keyCommentDone) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
			else if (chompKeep && onChompKeep) onChompKeep();
			return str;
		}
		if (keyCommentDone) keyComment = null;
		if (explicitKey) {
			if (keyComment) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
			str = `? ${str}\n${indent}:`;
		} else {
			str = `${str}:`;
			if (keyComment) str += stringifyComment.lineComment(str, ctx.indent, commentString(keyComment));
		}
		let vsb, vcb, valueComment;
		if (identity.isNode(value)) {
			vsb = !!value.spaceBefore;
			vcb = value.commentBefore;
			valueComment = value.comment;
		} else {
			vsb = false;
			vcb = null;
			valueComment = null;
			if (value && typeof value === "object") value = doc.createNode(value);
		}
		ctx.implicitKey = false;
		if (!explicitKey && !keyComment && identity.isScalar(value)) ctx.indentAtStart = str.length + 1;
		chompKeep = false;
		if (!indentSeq && indentStep.length >= 2 && !ctx.inFlow && !explicitKey && identity.isSeq(value) && !value.flow && !value.tag && !value.anchor) ctx.indent = ctx.indent.substring(2);
		let valueCommentDone = false;
		const valueStr = stringify.stringify(value, ctx, () => valueCommentDone = true, () => chompKeep = true);
		let ws = " ";
		if (keyComment || vsb || vcb) {
			ws = vsb ? "\n" : "";
			if (vcb) {
				const cs = commentString(vcb);
				ws += `\n${stringifyComment.indentComment(cs, ctx.indent)}`;
			}
			if (valueStr === "" && !ctx.inFlow) {
				if (ws === "\n" && valueComment) ws = "\n\n";
			} else ws += `\n${ctx.indent}`;
		} else if (!explicitKey && identity.isCollection(value)) {
			const vs0 = valueStr[0];
			const nl0 = valueStr.indexOf("\n");
			const hasNewline = nl0 !== -1;
			const flow = ctx.inFlow ?? value.flow ?? value.items.length === 0;
			if (hasNewline || !flow) {
				let hasPropsLine = false;
				if (hasNewline && (vs0 === "&" || vs0 === "!")) {
					let sp0 = valueStr.indexOf(" ");
					if (vs0 === "&" && sp0 !== -1 && sp0 < nl0 && valueStr[sp0 + 1] === "!") sp0 = valueStr.indexOf(" ", sp0 + 1);
					if (sp0 === -1 || nl0 < sp0) hasPropsLine = true;
				}
				if (!hasPropsLine) ws = `\n${ctx.indent}`;
			}
		} else if (valueStr === "" || valueStr[0] === "\n") ws = "";
		str += ws + valueStr;
		if (ctx.inFlow) {
			if (valueCommentDone && onComment) onComment();
		} else if (valueComment && !valueCommentDone) str += stringifyComment.lineComment(str, ctx.indent, commentString(valueComment));
		else if (chompKeep && onChompKeep) onChompKeep();
		return str;
	}
	exports.stringifyPair = stringifyPair;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/log.js
var require_log = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process$2 = __require("process");
	function debug(logLevel, ...messages) {
		if (logLevel === "debug") console.log(...messages);
	}
	function warn(logLevel, warning) {
		if (logLevel === "debug" || logLevel === "warn") {
			if (typeof node_process$2.emitWarning === "function") node_process$2.emitWarning(warning);
			else console.warn(warning);
		}
	}
	exports.debug = debug;
	exports.warn = warn;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/merge.js
var require_merge = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var MERGE_KEY = "<<";
	var merge = {
		identify: (value) => value === MERGE_KEY || typeof value === "symbol" && value.description === MERGE_KEY,
		default: "key",
		tag: "tag:yaml.org,2002:merge",
		test: /^<<$/,
		resolve: () => Object.assign(new Scalar.Scalar(Symbol(MERGE_KEY)), { addToJSMap: addMergeToJSMap }),
		stringify: () => MERGE_KEY
	};
	var isMergeKey = (ctx, key) => (merge.identify(key) || identity.isScalar(key) && (!key.type || key.type === Scalar.Scalar.PLAIN) && merge.identify(key.value)) && ctx?.doc.schema.tags.some((tag) => tag.tag === merge.tag && tag.default);
	function addMergeToJSMap(ctx, map, value) {
		const source = resolveAliasValue(ctx, value);
		if (identity.isSeq(source)) for (const it of source.items) mergeValue(ctx, map, it);
		else if (Array.isArray(source)) for (const it of source) mergeValue(ctx, map, it);
		else mergeValue(ctx, map, source);
	}
	function mergeValue(ctx, map, value) {
		const source = resolveAliasValue(ctx, value);
		if (!identity.isMap(source)) throw new Error("Merge sources must be maps or map aliases");
		const srcMap = source.toJSON(null, ctx, Map);
		for (const [key, value] of srcMap) if (map instanceof Map) {
			if (!map.has(key)) map.set(key, value);
		} else if (map instanceof Set) map.add(key);
		else if (!Object.prototype.hasOwnProperty.call(map, key)) Object.defineProperty(map, key, {
			value,
			writable: true,
			enumerable: true,
			configurable: true
		});
		return map;
	}
	function resolveAliasValue(ctx, value) {
		return ctx && identity.isAlias(value) ? value.resolve(ctx.doc, ctx) : value;
	}
	exports.addMergeToJSMap = addMergeToJSMap;
	exports.isMergeKey = isMergeKey;
	exports.merge = merge;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/addPairToJSMap.js
var require_addPairToJSMap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var log = require_log();
	var merge = require_merge();
	var stringify = require_stringify();
	var identity = require_identity();
	var toJS = require_toJS();
	function addPairToJSMap(ctx, map, { key, value }) {
		if (identity.isNode(key) && key.addToJSMap) key.addToJSMap(ctx, map, value);
		else if (merge.isMergeKey(ctx, key)) merge.addMergeToJSMap(ctx, map, value);
		else {
			const jsKey = toJS.toJS(key, "", ctx);
			if (map instanceof Map) map.set(jsKey, toJS.toJS(value, jsKey, ctx));
			else if (map instanceof Set) map.add(jsKey);
			else {
				const stringKey = stringifyKey(key, jsKey, ctx);
				const jsValue = toJS.toJS(value, stringKey, ctx);
				if (stringKey in map) Object.defineProperty(map, stringKey, {
					value: jsValue,
					writable: true,
					enumerable: true,
					configurable: true
				});
				else map[stringKey] = jsValue;
			}
		}
		return map;
	}
	function stringifyKey(key, jsKey, ctx) {
		if (jsKey === null) return "";
		if (typeof jsKey !== "object") return String(jsKey);
		if (identity.isNode(key) && ctx?.doc) {
			const strCtx = stringify.createStringifyContext(ctx.doc, {});
			strCtx.anchors = /* @__PURE__ */ new Set();
			for (const node of ctx.anchors.keys()) strCtx.anchors.add(node.anchor);
			strCtx.inFlow = true;
			strCtx.inStringifyKey = true;
			const strKey = key.toString(strCtx);
			if (!ctx.mapKeyWarned) {
				let jsonStr = JSON.stringify(strKey);
				if (jsonStr.length > 40) jsonStr = jsonStr.substring(0, 36) + "...\"";
				log.warn(ctx.doc.options.logLevel, `Keys with collection values will be stringified due to JS Object restrictions: ${jsonStr}. Set mapAsMap: true to use object keys.`);
				ctx.mapKeyWarned = true;
			}
			return strKey;
		}
		return JSON.stringify(jsKey);
	}
	exports.addPairToJSMap = addPairToJSMap;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/Pair.js
var require_Pair = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var stringifyPair = require_stringifyPair();
	var addPairToJSMap = require_addPairToJSMap();
	var identity = require_identity();
	function createPair(key, value, ctx) {
		return new Pair(createNode.createNode(key, void 0, ctx), createNode.createNode(value, void 0, ctx));
	}
	var Pair = class Pair {
		constructor(key, value = null) {
			Object.defineProperty(this, identity.NODE_TYPE, { value: identity.PAIR });
			this.key = key;
			this.value = value;
		}
		clone(schema) {
			let { key, value } = this;
			if (identity.isNode(key)) key = key.clone(schema);
			if (identity.isNode(value)) value = value.clone(schema);
			return new Pair(key, value);
		}
		toJSON(_, ctx) {
			const pair = ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
			return addPairToJSMap.addPairToJSMap(ctx, pair, this);
		}
		toString(ctx, onComment, onChompKeep) {
			return ctx?.doc ? stringifyPair.stringifyPair(this, ctx, onComment, onChompKeep) : JSON.stringify(this);
		}
	};
	exports.Pair = Pair;
	exports.createPair = createPair;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyCollection.js
var require_stringifyCollection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyCollection(collection, ctx, options) {
		return (ctx.inFlow ?? collection.flow ? stringifyFlowCollection : stringifyBlockCollection)(collection, ctx, options);
	}
	function stringifyBlockCollection({ comment, items }, ctx, { blockItemPrefix, flowChars, itemIndent, onChompKeep, onComment }) {
		const { indent, options: { commentString } } = ctx;
		const itemCtx = Object.assign({}, ctx, {
			indent: itemIndent,
			type: null
		});
		let chompKeep = false;
		const lines = [];
		for (let i = 0; i < items.length; ++i) {
			const item = items[i];
			let comment = null;
			if (identity.isNode(item)) {
				if (!chompKeep && item.spaceBefore) lines.push("");
				addCommentBefore(ctx, lines, item.commentBefore, chompKeep);
				if (item.comment) comment = item.comment;
			} else if (identity.isPair(item)) {
				const ik = identity.isNode(item.key) ? item.key : null;
				if (ik) {
					if (!chompKeep && ik.spaceBefore) lines.push("");
					addCommentBefore(ctx, lines, ik.commentBefore, chompKeep);
				}
			}
			chompKeep = false;
			let str = stringify.stringify(item, itemCtx, () => comment = null, () => chompKeep = true);
			if (comment) str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
			if (chompKeep && comment) chompKeep = false;
			lines.push(blockItemPrefix + str);
		}
		let str;
		if (lines.length === 0) str = flowChars.start + flowChars.end;
		else {
			str = lines[0];
			for (let i = 1; i < lines.length; ++i) {
				const line = lines[i];
				str += line ? `\n${indent}${line}` : "\n";
			}
		}
		if (comment) {
			str += "\n" + stringifyComment.indentComment(commentString(comment), indent);
			if (onComment) onComment();
		} else if (chompKeep && onChompKeep) onChompKeep();
		return str;
	}
	function stringifyFlowCollection({ items }, ctx, { flowChars, itemIndent }) {
		const { indent, indentStep, flowCollectionPadding: fcPadding, options: { commentString } } = ctx;
		itemIndent += indentStep;
		const itemCtx = Object.assign({}, ctx, {
			indent: itemIndent,
			inFlow: true,
			type: null
		});
		let reqNewline = false;
		let linesAtValue = 0;
		const lines = [];
		for (let i = 0; i < items.length; ++i) {
			const item = items[i];
			let comment = null;
			if (identity.isNode(item)) {
				if (item.spaceBefore) lines.push("");
				addCommentBefore(ctx, lines, item.commentBefore, false);
				if (item.comment) comment = item.comment;
			} else if (identity.isPair(item)) {
				const ik = identity.isNode(item.key) ? item.key : null;
				if (ik) {
					if (ik.spaceBefore) lines.push("");
					addCommentBefore(ctx, lines, ik.commentBefore, false);
					if (ik.comment) reqNewline = true;
				}
				const iv = identity.isNode(item.value) ? item.value : null;
				if (iv) {
					if (iv.comment) comment = iv.comment;
					if (iv.commentBefore) reqNewline = true;
				} else if (item.value == null && ik?.comment) comment = ik.comment;
			}
			if (comment) reqNewline = true;
			let str = stringify.stringify(item, itemCtx, () => comment = null);
			reqNewline || (reqNewline = lines.length > linesAtValue || str.includes("\n"));
			if (i < items.length - 1) str += ",";
			else if (ctx.options.trailingComma) {
				if (ctx.options.lineWidth > 0) reqNewline || (reqNewline = lines.reduce((sum, line) => sum + line.length + 2, 2) + (str.length + 2) > ctx.options.lineWidth);
				if (reqNewline) str += ",";
			}
			if (comment) str += stringifyComment.lineComment(str, itemIndent, commentString(comment));
			lines.push(str);
			linesAtValue = lines.length;
		}
		const { start, end } = flowChars;
		if (lines.length === 0) return start + end;
		else {
			if (!reqNewline) {
				const len = lines.reduce((sum, line) => sum + line.length + 2, 2);
				reqNewline = ctx.options.lineWidth > 0 && len > ctx.options.lineWidth;
			}
			if (reqNewline) {
				let str = start;
				for (const line of lines) str += line ? `\n${indentStep}${indent}${line}` : "\n";
				return `${str}\n${indent}${end}`;
			} else return `${start}${fcPadding}${lines.join(" ")}${fcPadding}${end}`;
		}
	}
	function addCommentBefore({ indent, options: { commentString } }, lines, comment, chompKeep) {
		if (comment && chompKeep) comment = comment.replace(/^\n+/, "");
		if (comment) {
			const ic = stringifyComment.indentComment(commentString(comment), indent);
			lines.push(ic.trimStart());
		}
	}
	exports.stringifyCollection = stringifyCollection;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLMap.js
var require_YAMLMap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyCollection = require_stringifyCollection();
	var addPairToJSMap = require_addPairToJSMap();
	var Collection = require_Collection();
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	function findPair(items, key) {
		const k = identity.isScalar(key) ? key.value : key;
		for (const it of items) if (identity.isPair(it)) {
			if (it.key === key || it.key === k) return it;
			if (identity.isScalar(it.key) && it.key.value === k) return it;
		}
	}
	var YAMLMap = class extends Collection.Collection {
		static get tagName() {
			return "tag:yaml.org,2002:map";
		}
		constructor(schema) {
			super(identity.MAP, schema);
			this.items = [];
		}
		/**
		* A generic collection parsing method that can be extended
		* to other node classes that inherit from YAMLMap
		*/
		static from(schema, obj, ctx) {
			const { keepUndefined, replacer } = ctx;
			const map = new this(schema);
			const add = (key, value) => {
				if (typeof replacer === "function") value = replacer.call(obj, key, value);
				else if (Array.isArray(replacer) && !replacer.includes(key)) return;
				if (value !== void 0 || keepUndefined) map.items.push(Pair.createPair(key, value, ctx));
			};
			if (obj instanceof Map) for (const [key, value] of obj) add(key, value);
			else if (obj && typeof obj === "object") for (const key of Object.keys(obj)) add(key, obj[key]);
			if (typeof schema.sortMapEntries === "function") map.items.sort(schema.sortMapEntries);
			return map;
		}
		/**
		* Adds a value to the collection.
		*
		* @param overwrite - If not set `true`, using a key that is already in the
		*   collection will throw. Otherwise, overwrites the previous value.
		*/
		add(pair, overwrite) {
			let _pair;
			if (identity.isPair(pair)) _pair = pair;
			else if (!pair || typeof pair !== "object" || !("key" in pair)) _pair = new Pair.Pair(pair, pair?.value);
			else _pair = new Pair.Pair(pair.key, pair.value);
			const prev = findPair(this.items, _pair.key);
			const sortEntries = this.schema?.sortMapEntries;
			if (prev) {
				if (!overwrite) throw new Error(`Key ${_pair.key} already set`);
				if (identity.isScalar(prev.value) && Scalar.isScalarValue(_pair.value)) prev.value.value = _pair.value;
				else prev.value = _pair.value;
			} else if (sortEntries) {
				const i = this.items.findIndex((item) => sortEntries(_pair, item) < 0);
				if (i === -1) this.items.push(_pair);
				else this.items.splice(i, 0, _pair);
			} else this.items.push(_pair);
		}
		delete(key) {
			const it = findPair(this.items, key);
			if (!it) return false;
			return this.items.splice(this.items.indexOf(it), 1).length > 0;
		}
		get(key, keepScalar) {
			const node = findPair(this.items, key)?.value;
			return (!keepScalar && identity.isScalar(node) ? node.value : node) ?? void 0;
		}
		has(key) {
			return !!findPair(this.items, key);
		}
		set(key, value) {
			this.add(new Pair.Pair(key, value), true);
		}
		/**
		* @param ctx - Conversion context, originally set in Document#toJS()
		* @param {Class} Type - If set, forces the returned collection type
		* @returns Instance of Type, Map, or Object
		*/
		toJSON(_, ctx, Type) {
			const map = Type ? new Type() : ctx?.mapAsMap ? /* @__PURE__ */ new Map() : {};
			if (ctx?.onCreate) ctx.onCreate(map);
			for (const item of this.items) addPairToJSMap.addPairToJSMap(ctx, map, item);
			return map;
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			for (const item of this.items) if (!identity.isPair(item)) throw new Error(`Map items must all be pairs; found ${JSON.stringify(item)} instead`);
			if (!ctx.allNullValues && this.hasAllNullValues(false)) ctx = Object.assign({}, ctx, { allNullValues: true });
			return stringifyCollection.stringifyCollection(this, ctx, {
				blockItemPrefix: "",
				flowChars: {
					start: "{",
					end: "}"
				},
				itemIndent: ctx.indent || "",
				onChompKeep,
				onComment
			});
		}
	};
	exports.YAMLMap = YAMLMap;
	exports.findPair = findPair;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/map.js
var require_map = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var YAMLMap = require_YAMLMap();
	exports.map = {
		collection: "map",
		default: true,
		nodeClass: YAMLMap.YAMLMap,
		tag: "tag:yaml.org,2002:map",
		resolve(map, onError) {
			if (!identity.isMap(map)) onError("Expected a mapping for this tag");
			return map;
		},
		createNode: (schema, obj, ctx) => YAMLMap.YAMLMap.from(schema, obj, ctx)
	};
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/nodes/YAMLSeq.js
var require_YAMLSeq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var createNode = require_createNode();
	var stringifyCollection = require_stringifyCollection();
	var Collection = require_Collection();
	var identity = require_identity();
	var Scalar = require_Scalar();
	var toJS = require_toJS();
	var YAMLSeq = class extends Collection.Collection {
		static get tagName() {
			return "tag:yaml.org,2002:seq";
		}
		constructor(schema) {
			super(identity.SEQ, schema);
			this.items = [];
		}
		add(value) {
			this.items.push(value);
		}
		/**
		* Removes a value from the collection.
		*
		* `key` must contain a representation of an integer for this to succeed.
		* It may be wrapped in a `Scalar`.
		*
		* @returns `true` if the item was found and removed.
		*/
		delete(key) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") return false;
			return this.items.splice(idx, 1).length > 0;
		}
		get(key, keepScalar) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") return void 0;
			const it = this.items[idx];
			return !keepScalar && identity.isScalar(it) ? it.value : it;
		}
		/**
		* Checks if the collection includes a value with the key `key`.
		*
		* `key` must contain a representation of an integer for this to succeed.
		* It may be wrapped in a `Scalar`.
		*/
		has(key) {
			const idx = asItemIndex(key);
			return typeof idx === "number" && idx < this.items.length;
		}
		/**
		* Sets a value in this collection. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*
		* If `key` does not contain a representation of an integer, this will throw.
		* It may be wrapped in a `Scalar`.
		*/
		set(key, value) {
			const idx = asItemIndex(key);
			if (typeof idx !== "number") throw new Error(`Expected a valid index, not ${key}.`);
			const prev = this.items[idx];
			if (identity.isScalar(prev) && Scalar.isScalarValue(value)) prev.value = value;
			else this.items[idx] = value;
		}
		toJSON(_, ctx) {
			const seq = [];
			if (ctx?.onCreate) ctx.onCreate(seq);
			let i = 0;
			for (const item of this.items) seq.push(toJS.toJS(item, String(i++), ctx));
			return seq;
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			return stringifyCollection.stringifyCollection(this, ctx, {
				blockItemPrefix: "- ",
				flowChars: {
					start: "[",
					end: "]"
				},
				itemIndent: (ctx.indent || "") + "  ",
				onChompKeep,
				onComment
			});
		}
		static from(schema, obj, ctx) {
			const { replacer } = ctx;
			const seq = new this(schema);
			if (obj && Symbol.iterator in Object(obj)) {
				let i = 0;
				for (let it of obj) {
					if (typeof replacer === "function") {
						const key = obj instanceof Set ? it : String(i++);
						it = replacer.call(obj, key, it);
					}
					seq.items.push(createNode.createNode(it, void 0, ctx));
				}
			}
			return seq;
		}
	};
	function asItemIndex(key) {
		let idx = identity.isScalar(key) ? key.value : key;
		if (idx && typeof idx === "string") idx = Number(idx);
		return typeof idx === "number" && Number.isInteger(idx) && idx >= 0 ? idx : null;
	}
	exports.YAMLSeq = YAMLSeq;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/seq.js
var require_seq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var YAMLSeq = require_YAMLSeq();
	exports.seq = {
		collection: "seq",
		default: true,
		nodeClass: YAMLSeq.YAMLSeq,
		tag: "tag:yaml.org,2002:seq",
		resolve(seq, onError) {
			if (!identity.isSeq(seq)) onError("Expected a sequence for this tag");
			return seq;
		},
		createNode: (schema, obj, ctx) => YAMLSeq.YAMLSeq.from(schema, obj, ctx)
	};
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/string.js
var require_string = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyString = require_stringifyString();
	exports.string = {
		identify: (value) => typeof value === "string",
		default: true,
		tag: "tag:yaml.org,2002:str",
		resolve: (str) => str,
		stringify(item, ctx, onComment, onChompKeep) {
			ctx = Object.assign({ actualString: true }, ctx);
			return stringifyString.stringifyString(item, ctx, onComment, onChompKeep);
		}
	};
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/common/null.js
var require_null = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var nullTag = {
		identify: (value) => value == null,
		createNode: () => new Scalar.Scalar(null),
		default: true,
		tag: "tag:yaml.org,2002:null",
		test: /^(?:~|[Nn]ull|NULL)?$/,
		resolve: () => new Scalar.Scalar(null),
		stringify: ({ source }, ctx) => typeof source === "string" && nullTag.test.test(source) ? source : ctx.options.nullStr
	};
	exports.nullTag = nullTag;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/bool.js
var require_bool$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var boolTag = {
		identify: (value) => typeof value === "boolean",
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:[Tt]rue|TRUE|[Ff]alse|FALSE)$/,
		resolve: (str) => new Scalar.Scalar(str[0] === "t" || str[0] === "T"),
		stringify({ source, value }, ctx) {
			if (source && boolTag.test.test(source)) {
				if (value === (source[0] === "t" || source[0] === "T")) return source;
			}
			return value ? ctx.options.trueStr : ctx.options.falseStr;
		}
	};
	exports.boolTag = boolTag;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyNumber.js
var require_stringifyNumber = /* @__PURE__ */ __commonJSMin(((exports) => {
	function stringifyNumber({ format, minFractionDigits, tag, value }) {
		if (typeof value === "bigint") return String(value);
		const num = typeof value === "number" ? value : Number(value);
		if (!isFinite(num)) return isNaN(num) ? ".nan" : num < 0 ? "-.inf" : ".inf";
		let n = Object.is(value, -0) ? "-0" : JSON.stringify(value);
		if (!format && minFractionDigits && (!tag || tag === "tag:yaml.org,2002:float") && /^-?\d/.test(n) && !n.includes("e")) {
			let i = n.indexOf(".");
			if (i < 0) {
				i = n.length;
				n += ".";
			}
			let d = minFractionDigits - (n.length - i - 1);
			while (d-- > 0) n += "0";
		}
		return n;
	}
	exports.stringifyNumber = stringifyNumber;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/float.js
var require_float$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var stringifyNumber = require_stringifyNumber();
	var floatNaN = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
		resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
		stringify: stringifyNumber.stringifyNumber
	};
	var floatExp = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "EXP",
		test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)[eE][-+]?[0-9]+$/,
		resolve: (str) => parseFloat(str),
		stringify(node) {
			const num = Number(node.value);
			return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
		}
	};
	exports.float = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^[-+]?(?:\.[0-9]+|[0-9]+\.[0-9]*)$/,
		resolve(str) {
			const node = new Scalar.Scalar(parseFloat(str));
			const dot = str.indexOf(".");
			if (dot !== -1 && str[str.length - 1] === "0") node.minFractionDigits = str.length - dot - 1;
			return node;
		},
		stringify: stringifyNumber.stringifyNumber
	};
	exports.floatExp = floatExp;
	exports.floatNaN = floatNaN;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/int.js
var require_int$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
	var intResolve = (str, offset, radix, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str.substring(offset), radix);
	function intStringify(node, radix, prefix) {
		const { value } = node;
		if (intIdentify(value) && value >= 0) return prefix + value.toString(radix);
		return stringifyNumber.stringifyNumber(node);
	}
	var intOct = {
		identify: (value) => intIdentify(value) && value >= 0,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "OCT",
		test: /^0o[0-7]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 8, opt),
		stringify: (node) => intStringify(node, 8, "0o")
	};
	var int = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		test: /^[-+]?[0-9]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
		stringify: stringifyNumber.stringifyNumber
	};
	var intHex = {
		identify: (value) => intIdentify(value) && value >= 0,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "HEX",
		test: /^0x[0-9a-fA-F]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
		stringify: (node) => intStringify(node, 16, "0x")
	};
	exports.int = int;
	exports.intHex = intHex;
	exports.intOct = intOct;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/core/schema.js
var require_schema$2 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var bool = require_bool$1();
	var float = require_float$1();
	var int = require_int$1();
	exports.schema = [
		map.map,
		seq.seq,
		string.string,
		_null.nullTag,
		bool.boolTag,
		int.intOct,
		int.int,
		int.intHex,
		float.floatNaN,
		float.floatExp,
		float.float
	];
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/json/schema.js
var require_schema$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var map = require_map();
	var seq = require_seq();
	function intIdentify(value) {
		return typeof value === "bigint" || Number.isInteger(value);
	}
	var stringifyJSON = ({ value }) => JSON.stringify(value);
	var jsonScalars = [
		{
			identify: (value) => typeof value === "string",
			default: true,
			tag: "tag:yaml.org,2002:str",
			resolve: (str) => str,
			stringify: stringifyJSON
		},
		{
			identify: (value) => value == null,
			createNode: () => new Scalar.Scalar(null),
			default: true,
			tag: "tag:yaml.org,2002:null",
			test: /^null$/,
			resolve: () => null,
			stringify: stringifyJSON
		},
		{
			identify: (value) => typeof value === "boolean",
			default: true,
			tag: "tag:yaml.org,2002:bool",
			test: /^true$|^false$/,
			resolve: (str) => str === "true",
			stringify: stringifyJSON
		},
		{
			identify: intIdentify,
			default: true,
			tag: "tag:yaml.org,2002:int",
			test: /^-?(?:0|[1-9][0-9]*)$/,
			resolve: (str, _onError, { intAsBigInt }) => intAsBigInt ? BigInt(str) : parseInt(str, 10),
			stringify: ({ value }) => intIdentify(value) ? value.toString() : JSON.stringify(value)
		},
		{
			identify: (value) => typeof value === "number",
			default: true,
			tag: "tag:yaml.org,2002:float",
			test: /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]*)?(?:[eE][-+]?[0-9]+)?$/,
			resolve: (str) => parseFloat(str),
			stringify: stringifyJSON
		}
	];
	exports.schema = [map.map, seq.seq].concat(jsonScalars, {
		default: true,
		tag: "",
		test: /^/,
		resolve(str, onError) {
			onError(`Unresolved plain scalar ${JSON.stringify(str)}`);
			return str;
		}
	});
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/binary.js
var require_binary = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_buffer = __require("buffer");
	var Scalar = require_Scalar();
	var stringifyString = require_stringifyString();
	exports.binary = {
		identify: (value) => value instanceof Uint8Array,
		default: false,
		tag: "tag:yaml.org,2002:binary",
		/**
		* Returns a Buffer in node and an Uint8Array in browsers
		*
		* To use the resulting buffer as an image, you'll want to do something like:
		*
		*   const blob = new Blob([buffer], { type: 'image/jpeg' })
		*   document.querySelector('#photo').src = URL.createObjectURL(blob)
		*/
		resolve(src, onError) {
			if (typeof node_buffer.Buffer === "function") return node_buffer.Buffer.from(src, "base64");
			else if (typeof atob === "function") {
				const str = atob(src.replace(/[\n\r]/g, ""));
				const buffer = new Uint8Array(str.length);
				for (let i = 0; i < str.length; ++i) buffer[i] = str.charCodeAt(i);
				return buffer;
			} else {
				onError("This environment does not support reading binary tags; either Buffer or atob is required");
				return src;
			}
		},
		stringify({ comment, type, value }, ctx, onComment, onChompKeep) {
			if (!value) return "";
			const buf = value;
			let str;
			if (typeof node_buffer.Buffer === "function") str = buf instanceof node_buffer.Buffer ? buf.toString("base64") : node_buffer.Buffer.from(buf.buffer).toString("base64");
			else if (typeof btoa === "function") {
				let s = "";
				for (let i = 0; i < buf.length; ++i) s += String.fromCharCode(buf[i]);
				str = btoa(s);
			} else throw new Error("This environment does not support writing binary tags; either Buffer or btoa is required");
			type ?? (type = Scalar.Scalar.BLOCK_LITERAL);
			if (type !== Scalar.Scalar.QUOTE_DOUBLE) {
				const lineWidth = Math.max(ctx.options.lineWidth - ctx.indent.length, ctx.options.minContentWidth);
				const n = Math.ceil(str.length / lineWidth);
				const lines = new Array(n);
				for (let i = 0, o = 0; i < n; ++i, o += lineWidth) lines[i] = str.substr(o, lineWidth);
				str = lines.join(type === Scalar.Scalar.BLOCK_LITERAL ? "\n" : " ");
			}
			return stringifyString.stringifyString({
				comment,
				type,
				value: str
			}, ctx, onComment, onChompKeep);
		}
	};
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/pairs.js
var require_pairs = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	var YAMLSeq = require_YAMLSeq();
	function resolvePairs(seq, onError) {
		if (identity.isSeq(seq)) for (let i = 0; i < seq.items.length; ++i) {
			let item = seq.items[i];
			if (identity.isPair(item)) continue;
			else if (identity.isMap(item)) {
				if (item.items.length > 1) onError("Each pair must have its own sequence indicator");
				const pair = item.items[0] || new Pair.Pair(new Scalar.Scalar(null));
				if (item.commentBefore) pair.key.commentBefore = pair.key.commentBefore ? `${item.commentBefore}\n${pair.key.commentBefore}` : item.commentBefore;
				if (item.comment) {
					const cn = pair.value ?? pair.key;
					cn.comment = cn.comment ? `${item.comment}\n${cn.comment}` : item.comment;
				}
				item = pair;
			}
			seq.items[i] = identity.isPair(item) ? item : new Pair.Pair(item);
		}
		else onError("Expected a sequence for this tag");
		return seq;
	}
	function createPairs(schema, iterable, ctx) {
		const { replacer } = ctx;
		const pairs = new YAMLSeq.YAMLSeq(schema);
		pairs.tag = "tag:yaml.org,2002:pairs";
		let i = 0;
		if (iterable && Symbol.iterator in Object(iterable)) for (let it of iterable) {
			if (typeof replacer === "function") it = replacer.call(iterable, String(i++), it);
			let key, value;
			if (Array.isArray(it)) {
				if (it.length === 2) {
					key = it[0];
					value = it[1];
				} else throw new TypeError(`Expected [key, value] tuple: ${it}`);
			} else if (it && it instanceof Object) {
				const keys = Object.keys(it);
				if (keys.length === 1) {
					key = keys[0];
					value = it[key];
				} else throw new TypeError(`Expected tuple with one key, not ${keys.length} keys`);
			} else key = it;
			pairs.items.push(Pair.createPair(key, value, ctx));
		}
		return pairs;
	}
	var pairs = {
		collection: "seq",
		default: false,
		tag: "tag:yaml.org,2002:pairs",
		resolve: resolvePairs,
		createNode: createPairs
	};
	exports.createPairs = createPairs;
	exports.pairs = pairs;
	exports.resolvePairs = resolvePairs;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/omap.js
var require_omap = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var toJS = require_toJS();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var pairs = require_pairs();
	var YAMLOMap = class YAMLOMap extends YAMLSeq.YAMLSeq {
		constructor() {
			super();
			this.add = YAMLMap.YAMLMap.prototype.add.bind(this);
			this.delete = YAMLMap.YAMLMap.prototype.delete.bind(this);
			this.get = YAMLMap.YAMLMap.prototype.get.bind(this);
			this.has = YAMLMap.YAMLMap.prototype.has.bind(this);
			this.set = YAMLMap.YAMLMap.prototype.set.bind(this);
			this.tag = YAMLOMap.tag;
		}
		/**
		* If `ctx` is given, the return type is actually `Map<unknown, unknown>`,
		* but TypeScript won't allow widening the signature of a child method.
		*/
		toJSON(_, ctx) {
			if (!ctx) return super.toJSON(_);
			const map = /* @__PURE__ */ new Map();
			if (ctx?.onCreate) ctx.onCreate(map);
			for (const pair of this.items) {
				let key, value;
				if (identity.isPair(pair)) {
					key = toJS.toJS(pair.key, "", ctx);
					value = toJS.toJS(pair.value, key, ctx);
				} else key = toJS.toJS(pair, "", ctx);
				if (map.has(key)) throw new Error("Ordered maps must not include duplicate keys");
				map.set(key, value);
			}
			return map;
		}
		static from(schema, iterable, ctx) {
			const pairs$1 = pairs.createPairs(schema, iterable, ctx);
			const omap = new this();
			omap.items = pairs$1.items;
			return omap;
		}
	};
	YAMLOMap.tag = "tag:yaml.org,2002:omap";
	var omap = {
		collection: "seq",
		identify: (value) => value instanceof Map,
		nodeClass: YAMLOMap,
		default: false,
		tag: "tag:yaml.org,2002:omap",
		resolve(seq, onError) {
			const pairs$1 = pairs.resolvePairs(seq, onError);
			const seenKeys = [];
			for (const { key } of pairs$1.items) if (identity.isScalar(key)) {
				if (seenKeys.includes(key.value)) onError(`Ordered maps must not include duplicate keys: ${key.value}`);
				else seenKeys.push(key.value);
			}
			return Object.assign(new YAMLOMap(), pairs$1);
		},
		createNode: (schema, iterable, ctx) => YAMLOMap.from(schema, iterable, ctx)
	};
	exports.YAMLOMap = YAMLOMap;
	exports.omap = omap;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/bool.js
var require_bool = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	function boolStringify({ value, source }, ctx) {
		if (source && (value ? trueTag : falseTag).test.test(source)) return source;
		return value ? ctx.options.trueStr : ctx.options.falseStr;
	}
	var trueTag = {
		identify: (value) => value === true,
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:Y|y|[Yy]es|YES|[Tt]rue|TRUE|[Oo]n|ON)$/,
		resolve: () => new Scalar.Scalar(true),
		stringify: boolStringify
	};
	var falseTag = {
		identify: (value) => value === false,
		default: true,
		tag: "tag:yaml.org,2002:bool",
		test: /^(?:N|n|[Nn]o|NO|[Ff]alse|FALSE|[Oo]ff|OFF)$/,
		resolve: () => new Scalar.Scalar(false),
		stringify: boolStringify
	};
	exports.falseTag = falseTag;
	exports.trueTag = trueTag;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/float.js
var require_float = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var stringifyNumber = require_stringifyNumber();
	var floatNaN = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^(?:[-+]?\.(?:inf|Inf|INF)|\.nan|\.NaN|\.NAN)$/,
		resolve: (str) => str.slice(-3).toLowerCase() === "nan" ? NaN : str[0] === "-" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY,
		stringify: stringifyNumber.stringifyNumber
	};
	var floatExp = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "EXP",
		test: /^[-+]?(?:[0-9][0-9_]*)?(?:\.[0-9_]*)?[eE][-+]?[0-9]+$/,
		resolve: (str) => parseFloat(str.replace(/_/g, "")),
		stringify(node) {
			const num = Number(node.value);
			return isFinite(num) ? num.toExponential() : stringifyNumber.stringifyNumber(node);
		}
	};
	exports.float = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		test: /^[-+]?(?:[0-9][0-9_]*)?\.[0-9_]*$/,
		resolve(str) {
			const node = new Scalar.Scalar(parseFloat(str.replace(/_/g, "")));
			const dot = str.indexOf(".");
			if (dot !== -1) {
				const f = str.substring(dot + 1).replace(/_/g, "");
				if (f[f.length - 1] === "0") node.minFractionDigits = f.length;
			}
			return node;
		},
		stringify: stringifyNumber.stringifyNumber
	};
	exports.floatExp = floatExp;
	exports.floatNaN = floatNaN;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/int.js
var require_int = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	var intIdentify = (value) => typeof value === "bigint" || Number.isInteger(value);
	function intResolve(str, offset, radix, { intAsBigInt }) {
		const sign = str[0];
		if (sign === "-" || sign === "+") offset += 1;
		str = str.substring(offset).replace(/_/g, "");
		if (intAsBigInt) {
			switch (radix) {
				case 2:
					str = `0b${str}`;
					break;
				case 8:
					str = `0o${str}`;
					break;
				case 16: str = `0x${str}`;
			}
			const n = BigInt(str);
			return sign === "-" ? BigInt(-1) * n : n;
		}
		const n = parseInt(str, radix);
		return sign === "-" ? -1 * n : n;
	}
	function intStringify(node, radix, prefix) {
		const { value } = node;
		if (intIdentify(value)) {
			const str = value.toString(radix);
			return value < 0 ? "-" + prefix + str.substr(1) : prefix + str;
		}
		return stringifyNumber.stringifyNumber(node);
	}
	var intBin = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "BIN",
		test: /^[-+]?0b[0-1_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 2, opt),
		stringify: (node) => intStringify(node, 2, "0b")
	};
	var intOct = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "OCT",
		test: /^[-+]?0[0-7_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 1, 8, opt),
		stringify: (node) => intStringify(node, 8, "0")
	};
	var int = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		test: /^[-+]?[0-9][0-9_]*$/,
		resolve: (str, _onError, opt) => intResolve(str, 0, 10, opt),
		stringify: stringifyNumber.stringifyNumber
	};
	var intHex = {
		identify: intIdentify,
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "HEX",
		test: /^[-+]?0x[0-9a-fA-F_]+$/,
		resolve: (str, _onError, opt) => intResolve(str, 2, 16, opt),
		stringify: (node) => intStringify(node, 16, "0x")
	};
	exports.int = int;
	exports.intBin = intBin;
	exports.intHex = intHex;
	exports.intOct = intOct;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/set.js
var require_set = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var YAMLSet = class YAMLSet extends YAMLMap.YAMLMap {
		constructor(schema) {
			super(schema);
			this.tag = YAMLSet.tag;
		}
		add(key) {
			let pair;
			if (identity.isPair(key)) pair = key;
			else if (key && typeof key === "object" && "key" in key && "value" in key && key.value === null) pair = new Pair.Pair(key.key, null);
			else pair = new Pair.Pair(key, null);
			if (!YAMLMap.findPair(this.items, pair.key)) this.items.push(pair);
		}
		/**
		* If `keepPair` is `true`, returns the Pair matching `key`.
		* Otherwise, returns the value of that Pair's key.
		*/
		get(key, keepPair) {
			const pair = YAMLMap.findPair(this.items, key);
			return !keepPair && identity.isPair(pair) ? identity.isScalar(pair.key) ? pair.key.value : pair.key : pair;
		}
		set(key, value) {
			if (typeof value !== "boolean") throw new Error(`Expected boolean value for set(key, value) in a YAML set, not ${typeof value}`);
			const prev = YAMLMap.findPair(this.items, key);
			if (prev && !value) this.items.splice(this.items.indexOf(prev), 1);
			else if (!prev && value) this.items.push(new Pair.Pair(key));
		}
		toJSON(_, ctx) {
			return super.toJSON(_, ctx, Set);
		}
		toString(ctx, onComment, onChompKeep) {
			if (!ctx) return JSON.stringify(this);
			if (this.hasAllNullValues(true)) return super.toString(Object.assign({}, ctx, { allNullValues: true }), onComment, onChompKeep);
			else throw new Error("Set items must all have null values");
		}
		static from(schema, iterable, ctx) {
			const { replacer } = ctx;
			const set = new this(schema);
			if (iterable && Symbol.iterator in Object(iterable)) for (let value of iterable) {
				if (typeof replacer === "function") value = replacer.call(iterable, value, value);
				set.items.push(Pair.createPair(value, null, ctx));
			}
			return set;
		}
	};
	YAMLSet.tag = "tag:yaml.org,2002:set";
	var set = {
		collection: "map",
		identify: (value) => value instanceof Set,
		nodeClass: YAMLSet,
		default: false,
		tag: "tag:yaml.org,2002:set",
		createNode: (schema, iterable, ctx) => YAMLSet.from(schema, iterable, ctx),
		resolve(map, onError) {
			if (identity.isMap(map)) {
				if (map.hasAllNullValues(true)) return Object.assign(new YAMLSet(), map);
				else onError("Set items must all have null values");
			} else onError("Expected a mapping for this tag");
			return map;
		}
	};
	exports.YAMLSet = YAMLSet;
	exports.set = set;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/timestamp.js
var require_timestamp = /* @__PURE__ */ __commonJSMin(((exports) => {
	var stringifyNumber = require_stringifyNumber();
	/** Internal types handle bigint as number, because TS can't figure it out. */
	function parseSexagesimal(str, asBigInt) {
		const sign = str[0];
		const parts = sign === "-" || sign === "+" ? str.substring(1) : str;
		const num = (n) => asBigInt ? BigInt(n) : Number(n);
		const res = parts.replace(/_/g, "").split(":").reduce((res, p) => res * num(60) + num(p), num(0));
		return sign === "-" ? num(-1) * res : res;
	}
	/**
	* hhhh:mm:ss.sss
	*
	* Internal types handle bigint as number, because TS can't figure it out.
	*/
	function stringifySexagesimal(node) {
		let { value } = node;
		let num = (n) => n;
		if (typeof value === "bigint") num = (n) => BigInt(n);
		else if (isNaN(value) || !isFinite(value)) return stringifyNumber.stringifyNumber(node);
		let sign = "";
		if (value < 0) {
			sign = "-";
			value *= num(-1);
		}
		const _60 = num(60);
		const parts = [value % _60];
		if (value < 60) parts.unshift(0);
		else {
			value = (value - parts[0]) / _60;
			parts.unshift(value % _60);
			if (value >= 60) {
				value = (value - parts[0]) / _60;
				parts.unshift(value);
			}
		}
		return sign + parts.map((n) => String(n).padStart(2, "0")).join(":").replace(/000000\d*$/, "");
	}
	var intTime = {
		identify: (value) => typeof value === "bigint" || Number.isInteger(value),
		default: true,
		tag: "tag:yaml.org,2002:int",
		format: "TIME",
		test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+$/,
		resolve: (str, _onError, { intAsBigInt }) => parseSexagesimal(str, intAsBigInt),
		stringify: stringifySexagesimal
	};
	var floatTime = {
		identify: (value) => typeof value === "number",
		default: true,
		tag: "tag:yaml.org,2002:float",
		format: "TIME",
		test: /^[-+]?[0-9][0-9_]*(?::[0-5]?[0-9])+\.[0-9_]*$/,
		resolve: (str) => parseSexagesimal(str, false),
		stringify: stringifySexagesimal
	};
	var timestamp = {
		identify: (value) => value instanceof Date,
		default: true,
		tag: "tag:yaml.org,2002:timestamp",
		test: RegExp("^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:(?:t|T|[ \\t]+)([0-9]{1,2}):([0-9]{1,2}):([0-9]{1,2}(\\.[0-9]+)?)(?:[ \\t]*(Z|[-+][012]?[0-9](?::[0-9]{2})?))?)?$"),
		resolve(str) {
			const match = str.match(timestamp.test);
			if (!match) throw new Error("!!timestamp expects a date, starting with yyyy-mm-dd");
			const [, year, month, day, hour, minute, second] = match.map(Number);
			const millisec = match[7] ? Number((match[7] + "00").substr(1, 3)) : 0;
			let date = Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0, millisec);
			const tz = match[8];
			if (tz && tz !== "Z") {
				let d = parseSexagesimal(tz, false);
				if (Math.abs(d) < 30) d *= 60;
				date -= 6e4 * d;
			}
			return new Date(date);
		},
		stringify: ({ value }) => value?.toISOString().replace(/(T00:00:00)?\.000Z$/, "") ?? ""
	};
	exports.floatTime = floatTime;
	exports.intTime = intTime;
	exports.timestamp = timestamp;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/yaml-1.1/schema.js
var require_schema = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var binary = require_binary();
	var bool = require_bool();
	var float = require_float();
	var int = require_int();
	var merge = require_merge();
	var omap = require_omap();
	var pairs = require_pairs();
	var set = require_set();
	var timestamp = require_timestamp();
	exports.schema = [
		map.map,
		seq.seq,
		string.string,
		_null.nullTag,
		bool.trueTag,
		bool.falseTag,
		int.intBin,
		int.intOct,
		int.int,
		int.intHex,
		float.floatNaN,
		float.floatExp,
		float.float,
		binary.binary,
		merge.merge,
		omap.omap,
		pairs.pairs,
		set.set,
		timestamp.intTime,
		timestamp.floatTime,
		timestamp.timestamp
	];
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/tags.js
var require_tags = /* @__PURE__ */ __commonJSMin(((exports) => {
	var map = require_map();
	var _null = require_null();
	var seq = require_seq();
	var string = require_string();
	var bool = require_bool$1();
	var float = require_float$1();
	var int = require_int$1();
	var schema = require_schema$2();
	var schema$1 = require_schema$1();
	var binary = require_binary();
	var merge = require_merge();
	var omap = require_omap();
	var pairs = require_pairs();
	var schema$2 = require_schema();
	var set = require_set();
	var timestamp = require_timestamp();
	var schemas = /* @__PURE__ */ new Map([
		["core", schema.schema],
		["failsafe", [
			map.map,
			seq.seq,
			string.string
		]],
		["json", schema$1.schema],
		["yaml11", schema$2.schema],
		["yaml-1.1", schema$2.schema]
	]);
	var tagsByName = {
		binary: binary.binary,
		bool: bool.boolTag,
		float: float.float,
		floatExp: float.floatExp,
		floatNaN: float.floatNaN,
		floatTime: timestamp.floatTime,
		int: int.int,
		intHex: int.intHex,
		intOct: int.intOct,
		intTime: timestamp.intTime,
		map: map.map,
		merge: merge.merge,
		null: _null.nullTag,
		omap: omap.omap,
		pairs: pairs.pairs,
		seq: seq.seq,
		set: set.set,
		timestamp: timestamp.timestamp
	};
	var coreKnownTags = {
		"tag:yaml.org,2002:binary": binary.binary,
		"tag:yaml.org,2002:merge": merge.merge,
		"tag:yaml.org,2002:omap": omap.omap,
		"tag:yaml.org,2002:pairs": pairs.pairs,
		"tag:yaml.org,2002:set": set.set,
		"tag:yaml.org,2002:timestamp": timestamp.timestamp
	};
	function getTags(customTags, schemaName, addMergeTag) {
		const schemaTags = schemas.get(schemaName);
		if (schemaTags && !customTags) return addMergeTag && !schemaTags.includes(merge.merge) ? schemaTags.concat(merge.merge) : schemaTags.slice();
		let tags = schemaTags;
		if (!tags) {
			if (Array.isArray(customTags)) tags = [];
			else {
				const keys = Array.from(schemas.keys()).filter((key) => key !== "yaml11").map((key) => JSON.stringify(key)).join(", ");
				throw new Error(`Unknown schema "${schemaName}"; use one of ${keys} or define customTags array`);
			}
		}
		if (Array.isArray(customTags)) for (const tag of customTags) tags = tags.concat(tag);
		else if (typeof customTags === "function") tags = customTags(tags.slice());
		if (addMergeTag) tags = tags.concat(merge.merge);
		return tags.reduce((tags, tag) => {
			const tagObj = typeof tag === "string" ? tagsByName[tag] : tag;
			if (!tagObj) {
				const tagName = JSON.stringify(tag);
				const keys = Object.keys(tagsByName).map((key) => JSON.stringify(key)).join(", ");
				throw new Error(`Unknown custom tag ${tagName}; use one of ${keys}`);
			}
			if (!tags.includes(tagObj)) tags.push(tagObj);
			return tags;
		}, []);
	}
	exports.coreKnownTags = coreKnownTags;
	exports.getTags = getTags;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/schema/Schema.js
var require_Schema = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var map = require_map();
	var seq = require_seq();
	var string = require_string();
	var tags = require_tags();
	var sortMapEntriesByKey = (a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
	exports.Schema = class Schema {
		constructor({ compat, customTags, merge, resolveKnownTags, schema, sortMapEntries, toStringDefaults }) {
			this.compat = Array.isArray(compat) ? tags.getTags(compat, "compat") : compat ? tags.getTags(null, compat) : null;
			this.name = typeof schema === "string" && schema || "core";
			this.knownTags = resolveKnownTags ? tags.coreKnownTags : {};
			this.tags = tags.getTags(customTags, this.name, merge);
			this.toStringOptions = toStringDefaults ?? null;
			Object.defineProperty(this, identity.MAP, { value: map.map });
			Object.defineProperty(this, identity.SCALAR, { value: string.string });
			Object.defineProperty(this, identity.SEQ, { value: seq.seq });
			this.sortMapEntries = typeof sortMapEntries === "function" ? sortMapEntries : sortMapEntries === true ? sortMapEntriesByKey : null;
		}
		clone() {
			const copy = Object.create(Schema.prototype, Object.getOwnPropertyDescriptors(this));
			copy.tags = this.tags.slice();
			return copy;
		}
	};
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/stringify/stringifyDocument.js
var require_stringifyDocument = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var stringify = require_stringify();
	var stringifyComment = require_stringifyComment();
	function stringifyDocument(doc, options) {
		const lines = [];
		let hasDirectives = options.directives === true;
		if (options.directives !== false && doc.directives) {
			const dir = doc.directives.toString(doc);
			if (dir) {
				lines.push(dir);
				hasDirectives = true;
			} else if (doc.directives.docStart) hasDirectives = true;
		}
		if (hasDirectives) lines.push("---");
		const ctx = stringify.createStringifyContext(doc, options);
		const { commentString } = ctx.options;
		if (doc.commentBefore) {
			if (lines.length !== 1) lines.unshift("");
			const cs = commentString(doc.commentBefore);
			lines.unshift(stringifyComment.indentComment(cs, ""));
		}
		let chompKeep = false;
		let contentComment = null;
		if (doc.contents) {
			if (identity.isNode(doc.contents)) {
				if (doc.contents.spaceBefore && hasDirectives) lines.push("");
				if (doc.contents.commentBefore) {
					const cs = commentString(doc.contents.commentBefore);
					lines.push(stringifyComment.indentComment(cs, ""));
				}
				ctx.forceBlockIndent = !!doc.comment;
				contentComment = doc.contents.comment;
			}
			const onChompKeep = contentComment ? void 0 : () => chompKeep = true;
			let body = stringify.stringify(doc.contents, ctx, () => contentComment = null, onChompKeep);
			if (contentComment) body += stringifyComment.lineComment(body, "", commentString(contentComment));
			if ((body[0] === "|" || body[0] === ">") && lines[lines.length - 1] === "---") lines[lines.length - 1] = `--- ${body}`;
			else lines.push(body);
		} else lines.push(stringify.stringify(doc.contents, ctx));
		if (doc.directives?.docEnd) {
			if (doc.comment) {
				const cs = commentString(doc.comment);
				if (cs.includes("\n")) {
					lines.push("...");
					lines.push(stringifyComment.indentComment(cs, ""));
				} else lines.push(`... ${cs}`);
			} else lines.push("...");
		} else {
			let dc = doc.comment;
			if (dc && chompKeep) dc = dc.replace(/^\n+/, "");
			if (dc) {
				if ((!chompKeep || contentComment) && lines[lines.length - 1] !== "") lines.push("");
				lines.push(stringifyComment.indentComment(commentString(dc), ""));
			}
		}
		return lines.join("\n") + "\n";
	}
	exports.stringifyDocument = stringifyDocument;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/doc/Document.js
var require_Document = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var Collection = require_Collection();
	var identity = require_identity();
	var Pair = require_Pair();
	var toJS = require_toJS();
	var Schema = require_Schema();
	var stringifyDocument = require_stringifyDocument();
	var anchors = require_anchors();
	var applyReviver = require_applyReviver();
	var createNode = require_createNode();
	var directives = require_directives();
	var Document = class Document {
		constructor(value, replacer, options) {
			/** A comment before this Document */
			this.commentBefore = null;
			/** A comment immediately after this Document */
			this.comment = null;
			/** Errors encountered during parsing. */
			this.errors = [];
			/** Warnings encountered during parsing. */
			this.warnings = [];
			Object.defineProperty(this, identity.NODE_TYPE, { value: identity.DOC });
			let _replacer = null;
			if (typeof replacer === "function" || Array.isArray(replacer)) _replacer = replacer;
			else if (options === void 0 && replacer) {
				options = replacer;
				replacer = void 0;
			}
			const opt = Object.assign({
				intAsBigInt: false,
				keepSourceTokens: false,
				logLevel: "warn",
				prettyErrors: true,
				strict: true,
				stringKeys: false,
				uniqueKeys: true,
				version: "1.2"
			}, options);
			this.options = opt;
			let { version } = opt;
			if (options?._directives) {
				this.directives = options._directives.atDocument();
				if (this.directives.yaml.explicit) version = this.directives.yaml.version;
			} else this.directives = new directives.Directives({ version });
			this.setSchema(version, options);
			this.contents = value === void 0 ? null : this.createNode(value, _replacer, options);
		}
		/**
		* Create a deep copy of this Document and its contents.
		*
		* Custom Node values that inherit from `Object` still refer to their original instances.
		*/
		clone() {
			const copy = Object.create(Document.prototype, { [identity.NODE_TYPE]: { value: identity.DOC } });
			copy.commentBefore = this.commentBefore;
			copy.comment = this.comment;
			copy.errors = this.errors.slice();
			copy.warnings = this.warnings.slice();
			copy.options = Object.assign({}, this.options);
			if (this.directives) copy.directives = this.directives.clone();
			copy.schema = this.schema.clone();
			copy.contents = identity.isNode(this.contents) ? this.contents.clone(copy.schema) : this.contents;
			if (this.range) copy.range = this.range.slice();
			return copy;
		}
		/** Adds a value to the document. */
		add(value) {
			if (assertCollection(this.contents)) this.contents.add(value);
		}
		/** Adds a value to the document. */
		addIn(path, value) {
			if (assertCollection(this.contents)) this.contents.addIn(path, value);
		}
		/**
		* Create a new `Alias` node, ensuring that the target `node` has the required anchor.
		*
		* If `node` already has an anchor, `name` is ignored.
		* Otherwise, the `node.anchor` value will be set to `name`,
		* or if an anchor with that name is already present in the document,
		* `name` will be used as a prefix for a new unique anchor.
		* If `name` is undefined, the generated anchor will use 'a' as a prefix.
		*/
		createAlias(node, name) {
			if (!node.anchor) {
				const prev = anchors.anchorNames(this);
				node.anchor = !name || prev.has(name) ? anchors.findNewAnchor(name || "a", prev) : name;
			}
			return new Alias.Alias(node.anchor);
		}
		createNode(value, replacer, options) {
			let _replacer = void 0;
			if (typeof replacer === "function") {
				value = replacer.call({ "": value }, "", value);
				_replacer = replacer;
			} else if (Array.isArray(replacer)) {
				const keyToStr = (v) => typeof v === "number" || v instanceof String || v instanceof Number;
				const asStr = replacer.filter(keyToStr).map(String);
				if (asStr.length > 0) replacer = replacer.concat(asStr);
				_replacer = replacer;
			} else if (options === void 0 && replacer) {
				options = replacer;
				replacer = void 0;
			}
			const { aliasDuplicateObjects, anchorPrefix, flow, keepUndefined, onTagObj, tag } = options ?? {};
			const { onAnchor, setAnchors, sourceObjects } = anchors.createNodeAnchors(this, anchorPrefix || "a");
			const ctx = {
				aliasDuplicateObjects: aliasDuplicateObjects ?? true,
				keepUndefined: keepUndefined ?? false,
				onAnchor,
				onTagObj,
				replacer: _replacer,
				schema: this.schema,
				sourceObjects
			};
			const node = createNode.createNode(value, tag, ctx);
			if (flow && identity.isCollection(node)) node.flow = true;
			setAnchors();
			return node;
		}
		/**
		* Convert a key and a value into a `Pair` using the current schema,
		* recursively wrapping all values as `Scalar` or `Collection` nodes.
		*/
		createPair(key, value, options = {}) {
			const k = this.createNode(key, null, options);
			const v = this.createNode(value, null, options);
			return new Pair.Pair(k, v);
		}
		/**
		* Removes a value from the document.
		* @returns `true` if the item was found and removed.
		*/
		delete(key) {
			return assertCollection(this.contents) ? this.contents.delete(key) : false;
		}
		/**
		* Removes a value from the document.
		* @returns `true` if the item was found and removed.
		*/
		deleteIn(path) {
			if (Collection.isEmptyPath(path)) {
				if (this.contents == null) return false;
				this.contents = null;
				return true;
			}
			return assertCollection(this.contents) ? this.contents.deleteIn(path) : false;
		}
		/**
		* Returns item at `key`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		get(key, keepScalar) {
			return identity.isCollection(this.contents) ? this.contents.get(key, keepScalar) : void 0;
		}
		/**
		* Returns item at `path`, or `undefined` if not found. By default unwraps
		* scalar values from their surrounding node; to disable set `keepScalar` to
		* `true` (collections are always returned intact).
		*/
		getIn(path, keepScalar) {
			if (Collection.isEmptyPath(path)) return !keepScalar && identity.isScalar(this.contents) ? this.contents.value : this.contents;
			return identity.isCollection(this.contents) ? this.contents.getIn(path, keepScalar) : void 0;
		}
		/**
		* Checks if the document includes a value with the key `key`.
		*/
		has(key) {
			return identity.isCollection(this.contents) ? this.contents.has(key) : false;
		}
		/**
		* Checks if the document includes a value at `path`.
		*/
		hasIn(path) {
			if (Collection.isEmptyPath(path)) return this.contents !== void 0;
			return identity.isCollection(this.contents) ? this.contents.hasIn(path) : false;
		}
		/**
		* Sets a value in this document. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		set(key, value) {
			if (this.contents == null) this.contents = Collection.collectionFromPath(this.schema, [key], value);
			else if (assertCollection(this.contents)) this.contents.set(key, value);
		}
		/**
		* Sets a value in this document. For `!!set`, `value` needs to be a
		* boolean to add/remove the item from the set.
		*/
		setIn(path, value) {
			if (Collection.isEmptyPath(path)) this.contents = value;
			else if (this.contents == null) this.contents = Collection.collectionFromPath(this.schema, Array.from(path), value);
			else if (assertCollection(this.contents)) this.contents.setIn(path, value);
		}
		/**
		* Change the YAML version and schema used by the document.
		* A `null` version disables support for directives, explicit tags, anchors, and aliases.
		* It also requires the `schema` option to be given as a `Schema` instance value.
		*
		* Overrides all previously set schema options.
		*/
		setSchema(version, options = {}) {
			if (typeof version === "number") version = String(version);
			let opt;
			switch (version) {
				case "1.1":
					if (this.directives) this.directives.yaml.version = "1.1";
					else this.directives = new directives.Directives({ version: "1.1" });
					opt = {
						resolveKnownTags: false,
						schema: "yaml-1.1"
					};
					break;
				case "1.2":
				case "next":
					if (this.directives) this.directives.yaml.version = version;
					else this.directives = new directives.Directives({ version });
					opt = {
						resolveKnownTags: true,
						schema: "core"
					};
					break;
				case null:
					if (this.directives) delete this.directives;
					opt = null;
					break;
				default: {
					const sv = JSON.stringify(version);
					throw new Error(`Expected '1.1', '1.2' or null as first argument, but found: ${sv}`);
				}
			}
			if (options.schema instanceof Object) this.schema = options.schema;
			else if (opt) this.schema = new Schema.Schema(Object.assign(opt, options));
			else throw new Error(`With a null YAML version, the { schema: Schema } option is required`);
		}
		toJS({ json, jsonArg, mapAsMap, maxAliasCount, onAnchor, reviver } = {}) {
			const ctx = {
				anchors: /* @__PURE__ */ new Map(),
				doc: this,
				keep: !json,
				mapAsMap: mapAsMap === true,
				mapKeyWarned: false,
				maxAliasCount: typeof maxAliasCount === "number" ? maxAliasCount : 100
			};
			const res = toJS.toJS(this.contents, jsonArg ?? "", ctx);
			if (typeof onAnchor === "function") for (const { count, res } of ctx.anchors.values()) onAnchor(res, count);
			return typeof reviver === "function" ? applyReviver.applyReviver(reviver, { "": res }, "", res) : res;
		}
		/**
		* A JSON representation of the document `contents`.
		*
		* @param jsonArg Used by `JSON.stringify` to indicate the array index or
		*   property name.
		*/
		toJSON(jsonArg, onAnchor) {
			return this.toJS({
				json: true,
				jsonArg,
				mapAsMap: false,
				onAnchor
			});
		}
		/** A YAML representation of the document. */
		toString(options = {}) {
			if (this.errors.length > 0) throw new Error("Document with errors cannot be stringified");
			if ("indent" in options && (!Number.isInteger(options.indent) || Number(options.indent) <= 0)) {
				const s = JSON.stringify(options.indent);
				throw new Error(`"indent" option must be a positive integer, not ${s}`);
			}
			return stringifyDocument.stringifyDocument(this, options);
		}
	};
	function assertCollection(contents) {
		if (identity.isCollection(contents)) return true;
		throw new Error("Expected a YAML collection as document contents");
	}
	exports.Document = Document;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/errors.js
var require_errors = /* @__PURE__ */ __commonJSMin(((exports) => {
	var YAMLError = class extends Error {
		constructor(name, pos, code, message) {
			super();
			this.name = name;
			this.code = code;
			this.message = message;
			this.pos = pos;
		}
	};
	var YAMLParseError = class extends YAMLError {
		constructor(pos, code, message) {
			super("YAMLParseError", pos, code, message);
		}
	};
	var YAMLWarning = class extends YAMLError {
		constructor(pos, code, message) {
			super("YAMLWarning", pos, code, message);
		}
	};
	var prettifyError = (src, lc) => (error) => {
		if (error.pos[0] === -1) return;
		error.linePos = error.pos.map((pos) => lc.linePos(pos));
		const { line, col } = error.linePos[0];
		error.message += ` at line ${line}, column ${col}`;
		let ci = col - 1;
		let lineStr = src.substring(lc.lineStarts[line - 1], lc.lineStarts[line]).replace(/[\n\r]+$/, "");
		if (ci >= 60 && lineStr.length > 80) {
			const trimStart = Math.min(ci - 39, lineStr.length - 79);
			lineStr = "…" + lineStr.substring(trimStart);
			ci -= trimStart - 1;
		}
		if (lineStr.length > 80) lineStr = lineStr.substring(0, 79) + "…";
		if (line > 1 && /^ *$/.test(lineStr.substring(0, ci))) {
			let prev = src.substring(lc.lineStarts[line - 2], lc.lineStarts[line - 1]);
			if (prev.length > 80) prev = prev.substring(0, 79) + "…\n";
			lineStr = prev + lineStr;
		}
		if (/[^ ]/.test(lineStr)) {
			let count = 1;
			const end = error.linePos[1];
			if (end?.line === line && end.col > col) count = Math.max(1, Math.min(end.col - col, 80 - ci));
			const pointer = " ".repeat(ci) + "^".repeat(count);
			error.message += `:\n\n${lineStr}\n${pointer}\n`;
		}
	};
	exports.YAMLError = YAMLError;
	exports.YAMLParseError = YAMLParseError;
	exports.YAMLWarning = YAMLWarning;
	exports.prettifyError = prettifyError;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-props.js
var require_resolve_props = /* @__PURE__ */ __commonJSMin(((exports) => {
	function resolveProps(tokens, { flow, indicator, next, offset, onError, parentIndent, startOnNewline }) {
		let spaceBefore = false;
		let atNewline = startOnNewline;
		let hasSpace = startOnNewline;
		let comment = "";
		let commentSep = "";
		let hasNewline = false;
		let reqSpace = false;
		let tab = null;
		let anchor = null;
		let tag = null;
		let newlineAfterProp = null;
		let comma = null;
		let found = null;
		let start = null;
		for (const token of tokens) {
			if (reqSpace) {
				if (token.type !== "space" && token.type !== "newline" && token.type !== "comma") onError(token.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
				reqSpace = false;
			}
			if (tab) {
				if (atNewline && token.type !== "comment" && token.type !== "newline") onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
				tab = null;
			}
			switch (token.type) {
				case "space":
					if (!flow && (indicator !== "doc-start" || next?.type !== "flow-collection") && token.source.includes("	")) tab = token;
					hasSpace = true;
					break;
				case "comment": {
					if (!hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
					const cb = token.source.substring(1) || " ";
					if (!comment) comment = cb;
					else comment += commentSep + cb;
					commentSep = "";
					atNewline = false;
					break;
				}
				case "newline":
					if (atNewline) {
						if (comment) comment += token.source;
						else if (!found || indicator !== "seq-item-ind") spaceBefore = true;
					} else commentSep += token.source;
					atNewline = true;
					hasNewline = true;
					if (anchor || tag) newlineAfterProp = token;
					hasSpace = true;
					break;
				case "anchor":
					if (anchor) onError(token, "MULTIPLE_ANCHORS", "A node can have at most one anchor");
					if (token.source.endsWith(":")) onError(token.offset + token.source.length - 1, "BAD_ALIAS", "Anchor ending in : is ambiguous", true);
					anchor = token;
					start ?? (start = token.offset);
					atNewline = false;
					hasSpace = false;
					reqSpace = true;
					break;
				case "tag":
					if (tag) onError(token, "MULTIPLE_TAGS", "A node can have at most one tag");
					tag = token;
					start ?? (start = token.offset);
					atNewline = false;
					hasSpace = false;
					reqSpace = true;
					break;
				case indicator:
					if (anchor || tag) onError(token, "BAD_PROP_ORDER", `Anchors and tags must be after the ${token.source} indicator`);
					if (found) onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.source} in ${flow ?? "collection"}`);
					found = token;
					atNewline = indicator === "seq-item-ind" || indicator === "explicit-key-ind";
					hasSpace = false;
					break;
				case "comma": if (flow) {
					if (comma) onError(token, "UNEXPECTED_TOKEN", `Unexpected , in ${flow}`);
					comma = token;
					atNewline = false;
					hasSpace = false;
					break;
				}
				default:
					onError(token, "UNEXPECTED_TOKEN", `Unexpected ${token.type} token`);
					atNewline = false;
					hasSpace = false;
			}
		}
		const last = tokens[tokens.length - 1];
		const end = last ? last.offset + last.source.length : offset;
		if (reqSpace && next && next.type !== "space" && next.type !== "newline" && next.type !== "comma" && (next.type !== "scalar" || next.source !== "")) onError(next.offset, "MISSING_CHAR", "Tags and anchors must be separated from the next token by white space");
		if (tab && (atNewline && tab.indent <= parentIndent || next?.type === "block-map" || next?.type === "block-seq")) onError(tab, "TAB_AS_INDENT", "Tabs are not allowed as indentation");
		return {
			comma,
			found,
			spaceBefore,
			comment,
			hasNewline,
			anchor,
			tag,
			newlineAfterProp,
			end,
			start: start ?? end
		};
	}
	exports.resolveProps = resolveProps;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-contains-newline.js
var require_util_contains_newline = /* @__PURE__ */ __commonJSMin(((exports) => {
	function containsNewline(key) {
		if (!key) return null;
		switch (key.type) {
			case "alias":
			case "scalar":
			case "double-quoted-scalar":
			case "single-quoted-scalar":
				if (key.source.includes("\n")) return true;
				if (key.end) {
					for (const st of key.end) if (st.type === "newline") return true;
				}
				return false;
			case "flow-collection":
				for (const it of key.items) {
					for (const st of it.start) if (st.type === "newline") return true;
					if (it.sep) {
						for (const st of it.sep) if (st.type === "newline") return true;
					}
					if (containsNewline(it.key) || containsNewline(it.value)) return true;
				}
				return false;
			default: return true;
		}
	}
	exports.containsNewline = containsNewline;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-flow-indent-check.js
var require_util_flow_indent_check = /* @__PURE__ */ __commonJSMin(((exports) => {
	var utilContainsNewline = require_util_contains_newline();
	function flowIndentCheck(indent, fc, onError) {
		if (fc?.type === "flow-collection") {
			const end = fc.end[0];
			if (end.indent === indent && (end.source === "]" || end.source === "}") && utilContainsNewline.containsNewline(fc)) onError(end, "BAD_INDENT", "Flow end indicator should be more indented than parent", true);
		}
	}
	exports.flowIndentCheck = flowIndentCheck;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-map-includes.js
var require_util_map_includes = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	function mapIncludes(ctx, items, search) {
		const { uniqueKeys } = ctx.options;
		if (uniqueKeys === false) return false;
		const isEqual = typeof uniqueKeys === "function" ? uniqueKeys : (a, b) => a === b || identity.isScalar(a) && identity.isScalar(b) && a.value === b.value;
		return items.some((pair) => isEqual(pair.key, search));
	}
	exports.mapIncludes = mapIncludes;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-map.js
var require_resolve_block_map = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var resolveProps = require_resolve_props();
	var utilContainsNewline = require_util_contains_newline();
	var utilFlowIndentCheck = require_util_flow_indent_check();
	var utilMapIncludes = require_util_map_includes();
	var startColMsg = "All mapping items must start at the same column";
	function resolveBlockMap({ composeNode, composeEmptyNode }, ctx, bm, onError, tag) {
		const map = new ((tag?.nodeClass) ?? YAMLMap.YAMLMap)(ctx.schema);
		if (ctx.atRoot) ctx.atRoot = false;
		let offset = bm.offset;
		let commentEnd = null;
		for (const collItem of bm.items) {
			const { start, key, sep, value } = collItem;
			const keyProps = resolveProps.resolveProps(start, {
				indicator: "explicit-key-ind",
				next: key ?? sep?.[0],
				offset,
				onError,
				parentIndent: bm.indent,
				startOnNewline: true
			});
			const implicitKey = !keyProps.found;
			if (implicitKey) {
				if (key) {
					if (key.type === "block-seq") onError(offset, "BLOCK_AS_IMPLICIT_KEY", "A block sequence may not be used as an implicit map key");
					else if ("indent" in key && key.indent !== bm.indent) onError(offset, "BAD_INDENT", startColMsg);
				}
				if (!keyProps.anchor && !keyProps.tag && !sep) {
					commentEnd = keyProps.end;
					if (keyProps.comment) {
						if (map.comment) map.comment += "\n" + keyProps.comment;
						else map.comment = keyProps.comment;
					}
					continue;
				}
				if (keyProps.newlineAfterProp || utilContainsNewline.containsNewline(key)) onError(key ?? start[start.length - 1], "MULTILINE_IMPLICIT_KEY", "Implicit keys need to be on a single line");
			} else if (keyProps.found?.indent !== bm.indent) onError(offset, "BAD_INDENT", startColMsg);
			ctx.atKey = true;
			const keyStart = keyProps.end;
			const keyNode = key ? composeNode(ctx, key, keyProps, onError) : composeEmptyNode(ctx, keyStart, start, null, keyProps, onError);
			if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bm.indent, key, onError);
			ctx.atKey = false;
			if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode)) onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
			const valueProps = resolveProps.resolveProps(sep ?? [], {
				indicator: "map-value-ind",
				next: value,
				offset: keyNode.range[2],
				onError,
				parentIndent: bm.indent,
				startOnNewline: !key || key.type === "block-scalar"
			});
			offset = valueProps.end;
			if (valueProps.found) {
				if (implicitKey) {
					if (value?.type === "block-map" && !valueProps.hasNewline) onError(offset, "BLOCK_AS_IMPLICIT_KEY", "Nested mappings are not allowed in compact mappings");
					if (ctx.options.strict && keyProps.start < valueProps.found.offset - 1024) onError(keyNode.range, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit block mapping key");
				}
				const valueNode = value ? composeNode(ctx, value, valueProps, onError) : composeEmptyNode(ctx, offset, sep, null, valueProps, onError);
				if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bm.indent, value, onError);
				offset = valueNode.range[2];
				const pair = new Pair.Pair(keyNode, valueNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				map.items.push(pair);
			} else {
				if (implicitKey) onError(keyNode.range, "MISSING_CHAR", "Implicit map keys need to be followed by map values");
				if (valueProps.comment) {
					if (keyNode.comment) keyNode.comment += "\n" + valueProps.comment;
					else keyNode.comment = valueProps.comment;
				}
				const pair = new Pair.Pair(keyNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				map.items.push(pair);
			}
		}
		if (commentEnd && commentEnd < offset) onError(commentEnd, "IMPOSSIBLE", "Map comment with trailing content");
		map.range = [
			bm.offset,
			offset,
			commentEnd ?? offset
		];
		return map;
	}
	exports.resolveBlockMap = resolveBlockMap;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-seq.js
var require_resolve_block_seq = /* @__PURE__ */ __commonJSMin(((exports) => {
	var YAMLSeq = require_YAMLSeq();
	var resolveProps = require_resolve_props();
	var utilFlowIndentCheck = require_util_flow_indent_check();
	function resolveBlockSeq({ composeNode, composeEmptyNode }, ctx, bs, onError, tag) {
		const seq = new ((tag?.nodeClass) ?? YAMLSeq.YAMLSeq)(ctx.schema);
		if (ctx.atRoot) ctx.atRoot = false;
		if (ctx.atKey) ctx.atKey = false;
		let offset = bs.offset;
		let commentEnd = null;
		for (const { start, value } of bs.items) {
			const props = resolveProps.resolveProps(start, {
				indicator: "seq-item-ind",
				next: value,
				offset,
				onError,
				parentIndent: bs.indent,
				startOnNewline: true
			});
			if (!props.found) {
				if (props.anchor || props.tag || value) {
					if (value?.type === "block-seq") onError(props.end, "BAD_INDENT", "All sequence items must start at the same column");
					else onError(offset, "MISSING_CHAR", "Sequence item without - indicator");
				} else {
					commentEnd = props.end;
					if (props.comment) seq.comment = props.comment;
					continue;
				}
			}
			const node = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, start, null, props, onError);
			if (ctx.schema.compat) utilFlowIndentCheck.flowIndentCheck(bs.indent, value, onError);
			offset = node.range[2];
			seq.items.push(node);
		}
		seq.range = [
			bs.offset,
			offset,
			commentEnd ?? offset
		];
		return seq;
	}
	exports.resolveBlockSeq = resolveBlockSeq;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-end.js
var require_resolve_end = /* @__PURE__ */ __commonJSMin(((exports) => {
	function resolveEnd(end, offset, reqSpace, onError) {
		let comment = "";
		if (end) {
			let hasSpace = false;
			let sep = "";
			for (const token of end) {
				const { source, type } = token;
				switch (type) {
					case "space":
						hasSpace = true;
						break;
					case "comment": {
						if (reqSpace && !hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
						const cb = source.substring(1) || " ";
						if (!comment) comment = cb;
						else comment += sep + cb;
						sep = "";
						break;
					}
					case "newline":
						if (comment) sep += source;
						hasSpace = true;
						break;
					default: onError(token, "UNEXPECTED_TOKEN", `Unexpected ${type} at node end`);
				}
				offset += source.length;
			}
		}
		return {
			comment,
			offset
		};
	}
	exports.resolveEnd = resolveEnd;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-collection.js
var require_resolve_flow_collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Pair = require_Pair();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var resolveEnd = require_resolve_end();
	var resolveProps = require_resolve_props();
	var utilContainsNewline = require_util_contains_newline();
	var utilMapIncludes = require_util_map_includes();
	var blockMsg = "Block collections are not allowed within flow collections";
	var isBlock = (token) => token && (token.type === "block-map" || token.type === "block-seq");
	function resolveFlowCollection({ composeNode, composeEmptyNode }, ctx, fc, onError, tag) {
		const isMap = fc.start.source === "{";
		const fcName = isMap ? "flow map" : "flow sequence";
		const coll = new ((tag?.nodeClass) ?? (isMap ? YAMLMap.YAMLMap : YAMLSeq.YAMLSeq))(ctx.schema);
		coll.flow = true;
		const atRoot = ctx.atRoot;
		if (atRoot) ctx.atRoot = false;
		if (ctx.atKey) ctx.atKey = false;
		let offset = fc.offset + fc.start.source.length;
		for (let i = 0; i < fc.items.length; ++i) {
			const collItem = fc.items[i];
			const { start, key, sep, value } = collItem;
			const props = resolveProps.resolveProps(start, {
				flow: fcName,
				indicator: "explicit-key-ind",
				next: key ?? sep?.[0],
				offset,
				onError,
				parentIndent: fc.indent,
				startOnNewline: false
			});
			if (!props.found) {
				if (!props.anchor && !props.tag && !sep && !value) {
					if (i === 0 && props.comma) onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
					else if (i < fc.items.length - 1) onError(props.start, "UNEXPECTED_TOKEN", `Unexpected empty item in ${fcName}`);
					if (props.comment) {
						if (coll.comment) coll.comment += "\n" + props.comment;
						else coll.comment = props.comment;
					}
					offset = props.end;
					continue;
				}
				if (!isMap && ctx.options.strict && utilContainsNewline.containsNewline(key)) onError(key, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
			}
			if (i === 0) {
				if (props.comma) onError(props.comma, "UNEXPECTED_TOKEN", `Unexpected , in ${fcName}`);
			} else {
				if (!props.comma) onError(props.start, "MISSING_CHAR", `Missing , between ${fcName} items`);
				if (props.comment) {
					let prevItemComment = "";
					loop: for (const st of start) switch (st.type) {
						case "comma":
						case "space": break;
						case "comment":
							prevItemComment = st.source.substring(1);
							break loop;
						default: break loop;
					}
					if (prevItemComment) {
						let prev = coll.items[coll.items.length - 1];
						if (identity.isPair(prev)) prev = prev.value ?? prev.key;
						if (prev.comment) prev.comment += "\n" + prevItemComment;
						else prev.comment = prevItemComment;
						props.comment = props.comment.substring(prevItemComment.length + 1);
					}
				}
			}
			if (!isMap && !sep && !props.found) {
				const valueNode = value ? composeNode(ctx, value, props, onError) : composeEmptyNode(ctx, props.end, sep, null, props, onError);
				coll.items.push(valueNode);
				offset = valueNode.range[2];
				if (isBlock(value)) onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
			} else {
				ctx.atKey = true;
				const keyStart = props.end;
				const keyNode = key ? composeNode(ctx, key, props, onError) : composeEmptyNode(ctx, keyStart, start, null, props, onError);
				if (isBlock(key)) onError(keyNode.range, "BLOCK_IN_FLOW", blockMsg);
				ctx.atKey = false;
				const valueProps = resolveProps.resolveProps(sep ?? [], {
					flow: fcName,
					indicator: "map-value-ind",
					next: value,
					offset: keyNode.range[2],
					onError,
					parentIndent: fc.indent,
					startOnNewline: false
				});
				if (valueProps.found) {
					if (!isMap && !props.found && ctx.options.strict) {
						if (sep) for (const st of sep) {
							if (st === valueProps.found) break;
							if (st.type === "newline") {
								onError(st, "MULTILINE_IMPLICIT_KEY", "Implicit keys of flow sequence pairs need to be on a single line");
								break;
							}
						}
						if (props.start < valueProps.found.offset - 1024) onError(valueProps.found, "KEY_OVER_1024_CHARS", "The : indicator must be at most 1024 chars after the start of an implicit flow sequence key");
					}
				} else if (value) {
					if ("source" in value && value.source?.[0] === ":") onError(value, "MISSING_CHAR", `Missing space after : in ${fcName}`);
					else onError(valueProps.start, "MISSING_CHAR", `Missing , or : between ${fcName} items`);
				}
				const valueNode = value ? composeNode(ctx, value, valueProps, onError) : valueProps.found ? composeEmptyNode(ctx, valueProps.end, sep, null, valueProps, onError) : null;
				if (valueNode) {
					if (isBlock(value)) onError(valueNode.range, "BLOCK_IN_FLOW", blockMsg);
				} else if (valueProps.comment) {
					if (keyNode.comment) keyNode.comment += "\n" + valueProps.comment;
					else keyNode.comment = valueProps.comment;
				}
				const pair = new Pair.Pair(keyNode, valueNode);
				if (ctx.options.keepSourceTokens) pair.srcToken = collItem;
				if (isMap) {
					const map = coll;
					if (utilMapIncludes.mapIncludes(ctx, map.items, keyNode)) onError(keyStart, "DUPLICATE_KEY", "Map keys must be unique");
					map.items.push(pair);
				} else {
					const map = new YAMLMap.YAMLMap(ctx.schema);
					map.flow = true;
					map.items.push(pair);
					const endRange = (valueNode ?? keyNode).range;
					map.range = [
						keyNode.range[0],
						endRange[1],
						endRange[2]
					];
					coll.items.push(map);
				}
				offset = valueNode ? valueNode.range[2] : valueProps.end;
			}
		}
		const expectedEnd = isMap ? "}" : "]";
		const [ce, ...ee] = fc.end;
		let cePos = offset;
		if (ce?.source === expectedEnd) cePos = ce.offset + ce.source.length;
		else {
			const name = fcName[0].toUpperCase() + fcName.substring(1);
			const msg = atRoot ? `${name} must end with a ${expectedEnd}` : `${name} in block collection must be sufficiently indented and end with a ${expectedEnd}`;
			onError(offset, atRoot ? "MISSING_CHAR" : "BAD_INDENT", msg);
			if (ce && ce.source.length !== 1) ee.unshift(ce);
		}
		if (ee.length > 0) {
			const end = resolveEnd.resolveEnd(ee, cePos, ctx.options.strict, onError);
			if (end.comment) {
				if (coll.comment) coll.comment += "\n" + end.comment;
				else coll.comment = end.comment;
			}
			coll.range = [
				fc.offset,
				cePos,
				end.offset
			];
		} else coll.range = [
			fc.offset,
			cePos,
			cePos
		];
		return coll;
	}
	exports.resolveFlowCollection = resolveFlowCollection;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-collection.js
var require_compose_collection = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	var resolveBlockMap = require_resolve_block_map();
	var resolveBlockSeq = require_resolve_block_seq();
	var resolveFlowCollection = require_resolve_flow_collection();
	function resolveCollection(CN, ctx, token, onError, tagName, tag) {
		const coll = token.type === "block-map" ? resolveBlockMap.resolveBlockMap(CN, ctx, token, onError, tag) : token.type === "block-seq" ? resolveBlockSeq.resolveBlockSeq(CN, ctx, token, onError, tag) : resolveFlowCollection.resolveFlowCollection(CN, ctx, token, onError, tag);
		const Coll = coll.constructor;
		if (tagName === "!" || tagName === Coll.tagName) {
			coll.tag = Coll.tagName;
			return coll;
		}
		if (tagName) coll.tag = tagName;
		return coll;
	}
	function composeCollection(CN, ctx, token, props, onError) {
		const tagToken = props.tag;
		const tagName = !tagToken ? null : ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg));
		if (token.type === "block-seq") {
			const { anchor, newlineAfterProp: nl } = props;
			const lastProp = anchor && tagToken ? anchor.offset > tagToken.offset ? anchor : tagToken : anchor ?? tagToken;
			if (lastProp && (!nl || nl.offset < lastProp.offset)) onError(lastProp, "MISSING_CHAR", "Missing newline after block sequence props");
		}
		const expType = token.type === "block-map" ? "map" : token.type === "block-seq" ? "seq" : token.start.source === "{" ? "map" : "seq";
		if (!tagToken || !tagName || tagName === "!" || tagName === YAMLMap.YAMLMap.tagName && expType === "map" || tagName === YAMLSeq.YAMLSeq.tagName && expType === "seq") return resolveCollection(CN, ctx, token, onError, tagName);
		let tag = ctx.schema.tags.find((t) => t.tag === tagName && t.collection === expType);
		if (!tag) {
			const kt = ctx.schema.knownTags[tagName];
			if (kt?.collection === expType) {
				ctx.schema.tags.push(Object.assign({}, kt, { default: false }));
				tag = kt;
			} else {
				if (kt) onError(tagToken, "BAD_COLLECTION_TYPE", `${kt.tag} used for ${expType} collection, but expects ${kt.collection ?? "scalar"}`, true);
				else onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, true);
				return resolveCollection(CN, ctx, token, onError, tagName);
			}
		}
		const coll = resolveCollection(CN, ctx, token, onError, tagName, tag);
		const res = tag.resolve?.(coll, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg), ctx.options) ?? coll;
		const node = identity.isNode(res) ? res : new Scalar.Scalar(res);
		node.range = coll.range;
		node.tag = tagName;
		if (tag?.format) node.format = tag.format;
		return node;
	}
	exports.composeCollection = composeCollection;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-block-scalar.js
var require_resolve_block_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	function resolveBlockScalar(ctx, scalar, onError) {
		const start = scalar.offset;
		const header = parseBlockScalarHeader(scalar, ctx.options.strict, onError);
		if (!header) return {
			value: "",
			type: null,
			comment: "",
			range: [
				start,
				start,
				start
			]
		};
		const type = header.mode === ">" ? Scalar.Scalar.BLOCK_FOLDED : Scalar.Scalar.BLOCK_LITERAL;
		const lines = scalar.source ? splitLines(scalar.source) : [];
		let chompStart = lines.length;
		for (let i = lines.length - 1; i >= 0; --i) {
			const content = lines[i][1];
			if (content === "" || content === "\r") chompStart = i;
			else break;
		}
		if (chompStart === 0) {
			const value = header.chomp === "+" && lines.length > 0 ? "\n".repeat(Math.max(1, lines.length - 1)) : "";
			let end = start + header.length;
			if (scalar.source) end += scalar.source.length;
			return {
				value,
				type,
				comment: header.comment,
				range: [
					start,
					end,
					end
				]
			};
		}
		let trimIndent = scalar.indent + header.indent;
		let offset = scalar.offset + header.length;
		let contentStart = 0;
		for (let i = 0; i < chompStart; ++i) {
			const [indent, content] = lines[i];
			if (content === "" || content === "\r") {
				if (header.indent === 0 && indent.length > trimIndent) trimIndent = indent.length;
			} else {
				if (indent.length < trimIndent) onError(offset + indent.length, "MISSING_CHAR", "Block scalars with more-indented leading empty lines must use an explicit indentation indicator");
				if (header.indent === 0) trimIndent = indent.length;
				contentStart = i;
				if (trimIndent === 0 && !ctx.atRoot) onError(offset, "BAD_INDENT", "Block scalar values in collections must be indented");
				break;
			}
			offset += indent.length + content.length + 1;
		}
		for (let i = lines.length - 1; i >= chompStart; --i) if (lines[i][0].length > trimIndent) chompStart = i + 1;
		let value = "";
		let sep = "";
		let prevMoreIndented = false;
		for (let i = 0; i < contentStart; ++i) value += lines[i][0].slice(trimIndent) + "\n";
		for (let i = contentStart; i < chompStart; ++i) {
			let [indent, content] = lines[i];
			offset += indent.length + content.length + 1;
			const crlf = content[content.length - 1] === "\r";
			if (crlf) content = content.slice(0, -1);
			/* istanbul ignore if already caught in lexer */
			if (content && indent.length < trimIndent) {
				const message = `Block scalar lines must not be less indented than their ${header.indent ? "explicit indentation indicator" : "first line"}`;
				onError(offset - content.length - (crlf ? 2 : 1), "BAD_INDENT", message);
				indent = "";
			}
			if (type === Scalar.Scalar.BLOCK_LITERAL) {
				value += sep + indent.slice(trimIndent) + content;
				sep = "\n";
			} else if (indent.length > trimIndent || content[0] === "	") {
				if (sep === " ") sep = "\n";
				else if (!prevMoreIndented && sep === "\n") sep = "\n\n";
				value += sep + indent.slice(trimIndent) + content;
				sep = "\n";
				prevMoreIndented = true;
			} else if (content === "") {
				if (sep === "\n") value += "\n";
				else sep = "\n";
			} else {
				value += sep + content;
				sep = " ";
				prevMoreIndented = false;
			}
		}
		switch (header.chomp) {
			case "-": break;
			case "+":
				for (let i = chompStart; i < lines.length; ++i) value += "\n" + lines[i][0].slice(trimIndent);
				if (value[value.length - 1] !== "\n") value += "\n";
				break;
			default: value += "\n";
		}
		const end = start + header.length + scalar.source.length;
		return {
			value,
			type,
			comment: header.comment,
			range: [
				start,
				end,
				end
			]
		};
	}
	function parseBlockScalarHeader({ offset, props }, strict, onError) {
		/* istanbul ignore if should not happen */
		if (props[0].type !== "block-scalar-header") {
			onError(props[0], "IMPOSSIBLE", "Block scalar header not found");
			return null;
		}
		const { source } = props[0];
		const mode = source[0];
		let indent = 0;
		let chomp = "";
		let error = -1;
		for (let i = 1; i < source.length; ++i) {
			const ch = source[i];
			if (!chomp && (ch === "-" || ch === "+")) chomp = ch;
			else {
				const n = Number(ch);
				if (!indent && n) indent = n;
				else if (error === -1) error = offset + i;
			}
		}
		if (error !== -1) onError(error, "UNEXPECTED_TOKEN", `Block scalar header includes extra characters: ${source}`);
		let hasSpace = false;
		let comment = "";
		let length = source.length;
		for (let i = 1; i < props.length; ++i) {
			const token = props[i];
			switch (token.type) {
				case "space": hasSpace = true;
				case "newline":
					length += token.source.length;
					break;
				case "comment":
					if (strict && !hasSpace) onError(token, "MISSING_CHAR", "Comments must be separated from other tokens by white space characters");
					length += token.source.length;
					comment = token.source.substring(1);
					break;
				case "error":
					onError(token, "UNEXPECTED_TOKEN", token.message);
					length += token.source.length;
					break;
				/* istanbul ignore next should not happen */
				default: {
					onError(token, "UNEXPECTED_TOKEN", `Unexpected token in block scalar header: ${token.type}`);
					const ts = token.source;
					if (ts && typeof ts === "string") length += ts.length;
				}
			}
		}
		return {
			mode,
			indent,
			chomp,
			comment,
			length
		};
	}
	/** @returns Array of lines split up as `[indent, content]` */
	function splitLines(source) {
		const split = source.split(/\n( *)/);
		const first = split[0];
		const m = first.match(/^( *)/);
		const lines = [m?.[1] ? [m[1], first.slice(m[1].length)] : ["", first]];
		for (let i = 1; i < split.length; i += 2) lines.push([split[i], split[i + 1]]);
		return lines;
	}
	exports.resolveBlockScalar = resolveBlockScalar;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/resolve-flow-scalar.js
var require_resolve_flow_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Scalar = require_Scalar();
	var resolveEnd = require_resolve_end();
	function resolveFlowScalar(scalar, strict, onError) {
		const { offset, type, source, end } = scalar;
		let _type;
		let value;
		const _onError = (rel, code, msg) => onError(offset + rel, code, msg);
		switch (type) {
			case "scalar":
				_type = Scalar.Scalar.PLAIN;
				value = plainValue(source, _onError);
				break;
			case "single-quoted-scalar":
				_type = Scalar.Scalar.QUOTE_SINGLE;
				value = singleQuotedValue(source, _onError);
				break;
			case "double-quoted-scalar":
				_type = Scalar.Scalar.QUOTE_DOUBLE;
				value = doubleQuotedValue(source, _onError);
				break;
			/* istanbul ignore next should not happen */
			default:
				onError(scalar, "UNEXPECTED_TOKEN", `Expected a flow scalar value, but found: ${type}`);
				return {
					value: "",
					type: null,
					comment: "",
					range: [
						offset,
						offset + source.length,
						offset + source.length
					]
				};
		}
		const valueEnd = offset + source.length;
		const re = resolveEnd.resolveEnd(end, valueEnd, strict, onError);
		return {
			value,
			type: _type,
			comment: re.comment,
			range: [
				offset,
				valueEnd,
				re.offset
			]
		};
	}
	function plainValue(source, onError) {
		let badChar = "";
		switch (source[0]) {
			/* istanbul ignore next should not happen */
			case "	":
				badChar = "a tab character";
				break;
			case ",":
				badChar = "flow indicator character ,";
				break;
			case "%":
				badChar = "directive indicator character %";
				break;
			case "|":
			case ">":
				badChar = `block scalar indicator ${source[0]}`;
				break;
			case "@":
			case "`": badChar = `reserved character ${source[0]}`;
		}
		if (badChar) onError(0, "BAD_SCALAR_START", `Plain value cannot start with ${badChar}`);
		return unfoldLines(source);
	}
	function singleQuotedValue(source, onError) {
		if (source[source.length - 1] !== "'" || source.length === 1) onError(source.length, "MISSING_CHAR", "Missing closing 'quote");
		return unfoldLines(source.slice(1, -1)).replace(/''/g, "'");
	}
	function unfoldLines(source) {
		const line = /(.*?)\r?\n/sy;
		let match = line.exec(source);
		if (!match) return source;
		/**
		* The negative lookbehinds in these RegExps are to
		* prevent causing a polynomial search time in certain cases.
		*
		* The try-catch is for Safari < 16.4 and other old browsers:
		* https://caniuse.com/js-regexp-lookbehind
		*/
		let trimEnd, trimBoth;
		try {
			trimEnd = /* @__PURE__ */ new RegExp("(?<![ 	])[ 	]+$");
			trimBoth = /* @__PURE__ */ new RegExp("^[ 	]+|(?<![ 	])[ 	]+$", "g");
		} catch {
			trimEnd = /[ \t]+$/;
			trimBoth = /^[ \t]+|[ \t]+$/g;
		}
		let res = match[1].replace(trimEnd, "");
		let sep = " ";
		let pos = line.lastIndex;
		while (match = line.exec(source)) {
			const lm = match[1].replace(trimBoth, "");
			if (lm === "") {
				if (sep === "\n") res += sep;
				else sep = "\n";
			} else {
				res += sep + lm;
				sep = " ";
			}
			pos = line.lastIndex;
		}
		const last = /[ \t]*(.*)/sy;
		last.lastIndex = pos;
		match = last.exec(source);
		return res + sep + (match?.[1] ?? "");
	}
	function doubleQuotedValue(source, onError) {
		let res = "";
		for (let i = 1; i < source.length - 1; ++i) {
			const ch = source[i];
			if (ch === "\r" && source[i + 1] === "\n") continue;
			if (ch === "\n") {
				const { fold, offset } = foldNewline(source, i);
				res += fold;
				i = offset;
			} else if (ch === "\\") {
				let next = source[++i];
				const cc = escapeCodes[next];
				if (cc) res += cc;
				else if (next === "\n") {
					next = source[i + 1];
					while (next === " " || next === "	") next = source[++i + 1];
				} else if (next === "\r" && source[i + 1] === "\n") {
					next = source[++i + 1];
					while (next === " " || next === "	") next = source[++i + 1];
				} else if (next === "x" || next === "u" || next === "U") {
					const length = next === "x" ? 2 : next === "u" ? 4 : 8;
					res += parseCharCode(source, i + 1, length, onError);
					i += length;
				} else {
					const raw = source.substr(i - 1, 2);
					onError(i - 1, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
					res += raw;
				}
			} else if (ch === " " || ch === "	") {
				const wsStart = i;
				let next = source[i + 1];
				while (next === " " || next === "	") next = source[++i + 1];
				if (next !== "\n" && !(next === "\r" && source[i + 2] === "\n")) res += i > wsStart ? source.slice(wsStart, i + 1) : ch;
			} else res += ch;
		}
		if (source[source.length - 1] !== "\"" || source.length === 1) onError(source.length, "MISSING_CHAR", "Missing closing \"quote");
		return res;
	}
	/**
	* Fold a single newline into a space, multiple newlines to N - 1 newlines.
	* Presumes `source[offset] === '\n'`
	*/
	function foldNewline(source, offset) {
		let fold = "";
		let ch = source[offset + 1];
		while (ch === " " || ch === "	" || ch === "\n" || ch === "\r") {
			if (ch === "\r" && source[offset + 2] !== "\n") break;
			if (ch === "\n") fold += "\n";
			offset += 1;
			ch = source[offset + 1];
		}
		if (!fold) fold = " ";
		return {
			fold,
			offset
		};
	}
	var escapeCodes = {
		"0": "\0",
		a: "\x07",
		b: "\b",
		e: "\x1B",
		f: "\f",
		n: "\n",
		r: "\r",
		t: "	",
		v: "\v",
		N: "",
		_: "\xA0",
		L: "\u2028",
		P: "\u2029",
		" ": " ",
		"\"": "\"",
		"/": "/",
		"\\": "\\",
		"	": "	"
	};
	function parseCharCode(source, offset, length, onError) {
		const cc = source.substr(offset, length);
		const code = cc.length === length && /^[0-9a-fA-F]+$/.test(cc) ? parseInt(cc, 16) : NaN;
		try {
			return String.fromCodePoint(code);
		} catch {
			const raw = source.substr(offset - 2, length + 2);
			onError(offset - 2, "BAD_DQ_ESCAPE", `Invalid escape sequence ${raw}`);
			return raw;
		}
	}
	exports.resolveFlowScalar = resolveFlowScalar;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-scalar.js
var require_compose_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var identity = require_identity();
	var Scalar = require_Scalar();
	var resolveBlockScalar = require_resolve_block_scalar();
	var resolveFlowScalar = require_resolve_flow_scalar();
	function composeScalar(ctx, token, tagToken, onError) {
		const { value, type, comment, range } = token.type === "block-scalar" ? resolveBlockScalar.resolveBlockScalar(ctx, token, onError) : resolveFlowScalar.resolveFlowScalar(token, ctx.options.strict, onError);
		const tagName = tagToken ? ctx.directives.tagName(tagToken.source, (msg) => onError(tagToken, "TAG_RESOLVE_FAILED", msg)) : null;
		let tag;
		if (ctx.options.stringKeys && ctx.atKey) tag = ctx.schema[identity.SCALAR];
		else if (tagName) tag = findScalarTagByName(ctx.schema, value, tagName, tagToken, onError);
		else if (token.type === "scalar") tag = findScalarTagByTest(ctx, value, token, onError);
		else tag = ctx.schema[identity.SCALAR];
		let scalar;
		try {
			const res = tag.resolve(value, (msg) => onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg), ctx.options);
			scalar = identity.isScalar(res) ? res : new Scalar.Scalar(res);
		} catch (error) {
			const msg = error instanceof Error ? error.message : String(error);
			onError(tagToken ?? token, "TAG_RESOLVE_FAILED", msg);
			scalar = new Scalar.Scalar(value);
		}
		scalar.range = range;
		scalar.source = value;
		if (type) scalar.type = type;
		if (tagName) scalar.tag = tagName;
		if (tag.format) scalar.format = tag.format;
		if (comment) scalar.comment = comment;
		return scalar;
	}
	function findScalarTagByName(schema, value, tagName, tagToken, onError) {
		if (tagName === "!") return schema[identity.SCALAR];
		const matchWithTest = [];
		for (const tag of schema.tags) if (!tag.collection && tag.tag === tagName) {
			if (tag.default && tag.test) matchWithTest.push(tag);
			else return tag;
		}
		for (const tag of matchWithTest) if (tag.test?.test(value)) return tag;
		const kt = schema.knownTags[tagName];
		if (kt && !kt.collection) {
			schema.tags.push(Object.assign({}, kt, {
				default: false,
				test: void 0
			}));
			return kt;
		}
		onError(tagToken, "TAG_RESOLVE_FAILED", `Unresolved tag: ${tagName}`, tagName !== "tag:yaml.org,2002:str");
		return schema[identity.SCALAR];
	}
	function findScalarTagByTest({ atKey, directives, schema }, value, token, onError) {
		const tag = schema.tags.find((tag) => (tag.default === true || atKey && tag.default === "key") && tag.test?.test(value)) || schema[identity.SCALAR];
		if (schema.compat) {
			const compat = schema.compat.find((tag) => tag.default && tag.test?.test(value)) ?? schema[identity.SCALAR];
			if (tag.tag !== compat.tag) onError(token, "TAG_RESOLVE_FAILED", `Value may be parsed as either ${directives.tagString(tag.tag)} or ${directives.tagString(compat.tag)}`, true);
		}
		return tag;
	}
	exports.composeScalar = composeScalar;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/util-empty-scalar-position.js
var require_util_empty_scalar_position = /* @__PURE__ */ __commonJSMin(((exports) => {
	function emptyScalarPosition(offset, before, pos) {
		if (before) {
			pos ?? (pos = before.length);
			for (let i = pos - 1; i >= 0; --i) {
				let st = before[i];
				switch (st.type) {
					case "space":
					case "comment":
					case "newline":
						offset -= st.source.length;
						continue;
				}
				st = before[++i];
				while (st?.type === "space") {
					offset += st.source.length;
					st = before[++i];
				}
				break;
			}
		}
		return offset;
	}
	exports.emptyScalarPosition = emptyScalarPosition;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-node.js
var require_compose_node = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Alias = require_Alias();
	var identity = require_identity();
	var composeCollection = require_compose_collection();
	var composeScalar = require_compose_scalar();
	var resolveEnd = require_resolve_end();
	var utilEmptyScalarPosition = require_util_empty_scalar_position();
	var CN = {
		composeNode,
		composeEmptyNode
	};
	function composeNode(ctx, token, props, onError) {
		const atKey = ctx.atKey;
		const { spaceBefore, comment, anchor, tag } = props;
		let node;
		let isSrcToken = true;
		switch (token.type) {
			case "alias":
				node = composeAlias(ctx, token, onError);
				if (anchor || tag) onError(token, "ALIAS_PROPS", "An alias node must not specify any properties");
				break;
			case "scalar":
			case "single-quoted-scalar":
			case "double-quoted-scalar":
			case "block-scalar":
				node = composeScalar.composeScalar(ctx, token, tag, onError);
				if (anchor) node.anchor = anchor.source.substring(1);
				break;
			case "block-map":
			case "block-seq":
			case "flow-collection":
				try {
					node = composeCollection.composeCollection(CN, ctx, token, props, onError);
					if (anchor) node.anchor = anchor.source.substring(1);
				} catch (error) {
					onError(token, "RESOURCE_EXHAUSTION", error instanceof Error ? error.message : String(error));
				}
				break;
			default:
				onError(token, "UNEXPECTED_TOKEN", token.type === "error" ? token.message : `Unsupported token (type: ${token.type})`);
				isSrcToken = false;
		}
		node ?? (node = composeEmptyNode(ctx, token.offset, void 0, null, props, onError));
		if (anchor && node.anchor === "") onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
		if (atKey && ctx.options.stringKeys && (!identity.isScalar(node) || typeof node.value !== "string" || node.tag && node.tag !== "tag:yaml.org,2002:str")) onError(tag ?? token, "NON_STRING_KEY", "With stringKeys, all keys must be strings");
		if (spaceBefore) node.spaceBefore = true;
		if (comment) {
			if (token.type === "scalar" && token.source === "") node.comment = comment;
			else node.commentBefore = comment;
		}
		if (ctx.options.keepSourceTokens && isSrcToken) node.srcToken = token;
		return node;
	}
	function composeEmptyNode(ctx, offset, before, pos, { spaceBefore, comment, anchor, tag, end }, onError) {
		const token = {
			type: "scalar",
			offset: utilEmptyScalarPosition.emptyScalarPosition(offset, before, pos),
			indent: -1,
			source: ""
		};
		const node = composeScalar.composeScalar(ctx, token, tag, onError);
		if (anchor) {
			node.anchor = anchor.source.substring(1);
			if (node.anchor === "") onError(anchor, "BAD_ALIAS", "Anchor cannot be an empty string");
		}
		if (spaceBefore) node.spaceBefore = true;
		if (comment) {
			node.comment = comment;
			node.range[2] = end;
		}
		return node;
	}
	function composeAlias({ options }, { offset, source, end }, onError) {
		const alias = new Alias.Alias(source.substring(1));
		if (alias.source === "") onError(offset, "BAD_ALIAS", "Alias cannot be an empty string");
		if (alias.source.endsWith(":")) onError(offset + source.length - 1, "BAD_ALIAS", "Alias ending in : is ambiguous", true);
		const valueEnd = offset + source.length;
		const re = resolveEnd.resolveEnd(end, valueEnd, options.strict, onError);
		alias.range = [
			offset,
			valueEnd,
			re.offset
		];
		if (re.comment) alias.comment = re.comment;
		return alias;
	}
	exports.composeEmptyNode = composeEmptyNode;
	exports.composeNode = composeNode;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/compose-doc.js
var require_compose_doc = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Document = require_Document();
	var composeNode = require_compose_node();
	var resolveEnd = require_resolve_end();
	var resolveProps = require_resolve_props();
	function composeDoc(options, directives, { offset, start, value, end }, onError) {
		const opts = Object.assign({ _directives: directives }, options);
		const doc = new Document.Document(void 0, opts);
		const ctx = {
			atKey: false,
			atRoot: true,
			directives: doc.directives,
			options: doc.options,
			schema: doc.schema
		};
		const props = resolveProps.resolveProps(start, {
			indicator: "doc-start",
			next: value ?? end?.[0],
			offset,
			onError,
			parentIndent: 0,
			startOnNewline: true
		});
		if (props.found) {
			doc.directives.docStart = true;
			if (value && (value.type === "block-map" || value.type === "block-seq") && !props.hasNewline) onError(props.end, "MISSING_CHAR", "Block collection cannot start on same line with directives-end marker");
		}
		doc.contents = value ? composeNode.composeNode(ctx, value, props, onError) : composeNode.composeEmptyNode(ctx, props.end, start, null, props, onError);
		const contentEnd = doc.contents.range[2];
		const re = resolveEnd.resolveEnd(end, contentEnd, false, onError);
		if (re.comment) doc.comment = re.comment;
		doc.range = [
			offset,
			contentEnd,
			re.offset
		];
		return doc;
	}
	exports.composeDoc = composeDoc;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/compose/composer.js
var require_composer = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process$1 = __require("process");
	var directives = require_directives();
	var Document = require_Document();
	var errors = require_errors();
	var identity = require_identity();
	var composeDoc = require_compose_doc();
	var resolveEnd = require_resolve_end();
	function getErrorPos(src) {
		if (typeof src === "number") return [src, src + 1];
		if (Array.isArray(src)) return src.length === 2 ? src : [src[0], src[1]];
		const { offset, source } = src;
		return [offset, offset + (typeof source === "string" ? source.length : 1)];
	}
	function parsePrelude(prelude) {
		let comment = "";
		let atComment = false;
		let afterEmptyLine = false;
		for (let i = 0; i < prelude.length; ++i) {
			const source = prelude[i];
			switch (source[0]) {
				case "#":
					comment += (comment === "" ? "" : afterEmptyLine ? "\n\n" : "\n") + (source.substring(1) || " ");
					atComment = true;
					afterEmptyLine = false;
					break;
				case "%":
					if (prelude[i + 1]?.[0] !== "#") i += 1;
					atComment = false;
					break;
				default:
					if (!atComment) afterEmptyLine = true;
					atComment = false;
			}
		}
		return {
			comment,
			afterEmptyLine
		};
	}
	/**
	* Compose a stream of CST nodes into a stream of YAML Documents.
	*
	* ```ts
	* import { Composer, Parser } from 'yaml'
	*
	* const src: string = ...
	* const tokens = new Parser().parse(src)
	* const docs = new Composer().compose(tokens)
	* ```
	*/
	var Composer = class {
		constructor(options = {}) {
			this.doc = null;
			this.atDirectives = false;
			this.prelude = [];
			this.errors = [];
			this.warnings = [];
			this.onError = (source, code, message, warning) => {
				const pos = getErrorPos(source);
				if (warning) this.warnings.push(new errors.YAMLWarning(pos, code, message));
				else this.errors.push(new errors.YAMLParseError(pos, code, message));
			};
			this.directives = new directives.Directives({ version: options.version || "1.2" });
			this.options = options;
		}
		decorate(doc, afterDoc) {
			const { comment, afterEmptyLine } = parsePrelude(this.prelude);
			if (comment) {
				const dc = doc.contents;
				if (afterDoc) doc.comment = doc.comment ? `${doc.comment}\n${comment}` : comment;
				else if (afterEmptyLine || doc.directives.docStart || !dc) doc.commentBefore = comment;
				else if (identity.isCollection(dc) && !dc.flow && dc.items.length > 0) {
					let it = dc.items[0];
					if (identity.isPair(it)) it = it.key;
					const cb = it.commentBefore;
					it.commentBefore = cb ? `${comment}\n${cb}` : comment;
				} else {
					const cb = dc.commentBefore;
					dc.commentBefore = cb ? `${comment}\n${cb}` : comment;
				}
			}
			if (afterDoc) {
				for (let i = 0; i < this.errors.length; ++i) doc.errors.push(this.errors[i]);
				for (let i = 0; i < this.warnings.length; ++i) doc.warnings.push(this.warnings[i]);
			} else {
				doc.errors = this.errors;
				doc.warnings = this.warnings;
			}
			this.prelude = [];
			this.errors = [];
			this.warnings = [];
		}
		/**
		* Current stream status information.
		*
		* Mostly useful at the end of input for an empty stream.
		*/
		streamInfo() {
			return {
				comment: parsePrelude(this.prelude).comment,
				directives: this.directives,
				errors: this.errors,
				warnings: this.warnings
			};
		}
		/**
		* Compose tokens into documents.
		*
		* @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
		* @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
		*/
		*compose(tokens, forceDoc = false, endOffset = -1) {
			for (const token of tokens) yield* this.next(token);
			yield* this.end(forceDoc, endOffset);
		}
		/** Advance the composer by one CST token. */
		*next(token) {
			if (node_process$1.env.LOG_STREAM) console.dir(token, { depth: null });
			switch (token.type) {
				case "directive":
					this.directives.add(token.source, (offset, message, warning) => {
						const pos = getErrorPos(token);
						pos[0] += offset;
						this.onError(pos, "BAD_DIRECTIVE", message, warning);
					});
					this.prelude.push(token.source);
					this.atDirectives = true;
					break;
				case "document": {
					const doc = composeDoc.composeDoc(this.options, this.directives, token, this.onError);
					if (this.atDirectives && !doc.directives.docStart) this.onError(token, "MISSING_CHAR", "Missing directives-end/doc-start indicator line");
					this.decorate(doc, false);
					if (this.doc) yield this.doc;
					this.doc = doc;
					this.atDirectives = false;
					break;
				}
				case "byte-order-mark":
				case "space": break;
				case "comment":
				case "newline":
					this.prelude.push(token.source);
					break;
				case "error": {
					const msg = token.source ? `${token.message}: ${JSON.stringify(token.source)}` : token.message;
					const error = new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", msg);
					if (this.atDirectives || !this.doc) this.errors.push(error);
					else this.doc.errors.push(error);
					break;
				}
				case "doc-end": {
					if (!this.doc) {
						this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", "Unexpected doc-end without preceding document"));
						break;
					}
					this.doc.directives.docEnd = true;
					const end = resolveEnd.resolveEnd(token.end, token.offset + token.source.length, this.doc.options.strict, this.onError);
					this.decorate(this.doc, true);
					if (end.comment) {
						const dc = this.doc.comment;
						this.doc.comment = dc ? `${dc}\n${end.comment}` : end.comment;
					}
					this.doc.range[2] = end.offset;
					break;
				}
				default: this.errors.push(new errors.YAMLParseError(getErrorPos(token), "UNEXPECTED_TOKEN", `Unsupported token ${token.type}`));
			}
		}
		/**
		* Call at end of input to yield any remaining document.
		*
		* @param forceDoc - If the stream contains no document, still emit a final document including any comments and directives that would be applied to a subsequent document.
		* @param endOffset - Should be set if `forceDoc` is also set, to set the document range end and to indicate errors correctly.
		*/
		*end(forceDoc = false, endOffset = -1) {
			if (this.doc) {
				this.decorate(this.doc, true);
				yield this.doc;
				this.doc = null;
			} else if (forceDoc) {
				const opts = Object.assign({ _directives: this.directives }, this.options);
				const doc = new Document.Document(void 0, opts);
				if (this.atDirectives) this.onError(endOffset, "MISSING_CHAR", "Missing directives-end indicator line");
				doc.range = [
					0,
					endOffset,
					endOffset
				];
				this.decorate(doc, false);
				yield doc;
			}
		}
	};
	exports.Composer = Composer;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-scalar.js
var require_cst_scalar = /* @__PURE__ */ __commonJSMin(((exports) => {
	var resolveBlockScalar = require_resolve_block_scalar();
	var resolveFlowScalar = require_resolve_flow_scalar();
	var errors = require_errors();
	var stringifyString = require_stringifyString();
	function resolveAsScalar(token, strict = true, onError) {
		if (token) {
			const _onError = (pos, code, message) => {
				const offset = typeof pos === "number" ? pos : Array.isArray(pos) ? pos[0] : pos.offset;
				if (onError) onError(offset, code, message);
				else throw new errors.YAMLParseError([offset, offset + 1], code, message);
			};
			switch (token.type) {
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return resolveFlowScalar.resolveFlowScalar(token, strict, _onError);
				case "block-scalar": return resolveBlockScalar.resolveBlockScalar({ options: { strict } }, token, _onError);
			}
		}
		return null;
	}
	/**
	* Create a new scalar token with `value`
	*
	* Values that represent an actual string but may be parsed as a different type should use a `type` other than `'PLAIN'`,
	* as this function does not support any schema operations and won't check for such conflicts.
	*
	* @param value The string representation of the value, which will have its content properly indented.
	* @param context.end Comments and whitespace after the end of the value, or after the block scalar header. If undefined, a newline will be added.
	* @param context.implicitKey Being within an implicit key may affect the resolved type of the token's value.
	* @param context.indent The indent level of the token.
	* @param context.inFlow Is this scalar within a flow collection? This may affect the resolved type of the token's value.
	* @param context.offset The offset position of the token.
	* @param context.type The preferred type of the scalar token. If undefined, the previous type of the `token` will be used, defaulting to `'PLAIN'`.
	*/
	function createScalarToken(value, context) {
		const { implicitKey = false, indent, inFlow = false, offset = -1, type = "PLAIN" } = context;
		const source = stringifyString.stringifyString({
			type,
			value
		}, {
			implicitKey,
			indent: indent > 0 ? " ".repeat(indent) : "",
			inFlow,
			options: {
				blockQuote: true,
				lineWidth: -1
			}
		});
		const end = context.end ?? [{
			type: "newline",
			offset: -1,
			indent,
			source: "\n"
		}];
		switch (source[0]) {
			case "|":
			case ">": {
				const he = source.indexOf("\n");
				const head = source.substring(0, he);
				const body = source.substring(he + 1) + "\n";
				const props = [{
					type: "block-scalar-header",
					offset,
					indent,
					source: head
				}];
				if (!addEndtoBlockProps(props, end)) props.push({
					type: "newline",
					offset: -1,
					indent,
					source: "\n"
				});
				return {
					type: "block-scalar",
					offset,
					indent,
					props,
					source: body
				};
			}
			case "\"": return {
				type: "double-quoted-scalar",
				offset,
				indent,
				source,
				end
			};
			case "'": return {
				type: "single-quoted-scalar",
				offset,
				indent,
				source,
				end
			};
			default: return {
				type: "scalar",
				offset,
				indent,
				source,
				end
			};
		}
	}
	/**
	* Set the value of `token` to the given string `value`, overwriting any previous contents and type that it may have.
	*
	* Best efforts are made to retain any comments previously associated with the `token`,
	* though all contents within a collection's `items` will be overwritten.
	*
	* Values that represent an actual string but may be parsed as a different type should use a `type` other than `'PLAIN'`,
	* as this function does not support any schema operations and won't check for such conflicts.
	*
	* @param token Any token. If it does not include an `indent` value, the value will be stringified as if it were an implicit key.
	* @param value The string representation of the value, which will have its content properly indented.
	* @param context.afterKey In most cases, values after a key should have an additional level of indentation.
	* @param context.implicitKey Being within an implicit key may affect the resolved type of the token's value.
	* @param context.inFlow Being within a flow collection may affect the resolved type of the token's value.
	* @param context.type The preferred type of the scalar token. If undefined, the previous type of the `token` will be used, defaulting to `'PLAIN'`.
	*/
	function setScalarValue(token, value, context = {}) {
		let { afterKey = false, implicitKey = false, inFlow = false, type } = context;
		let indent = "indent" in token ? token.indent : null;
		if (afterKey && typeof indent === "number") indent += 2;
		if (!type) switch (token.type) {
			case "single-quoted-scalar":
				type = "QUOTE_SINGLE";
				break;
			case "double-quoted-scalar":
				type = "QUOTE_DOUBLE";
				break;
			case "block-scalar": {
				const header = token.props[0];
				if (header.type !== "block-scalar-header") throw new Error("Invalid block scalar header");
				type = header.source[0] === ">" ? "BLOCK_FOLDED" : "BLOCK_LITERAL";
				break;
			}
			default: type = "PLAIN";
		}
		const source = stringifyString.stringifyString({
			type,
			value
		}, {
			implicitKey: implicitKey || indent === null,
			indent: indent !== null && indent > 0 ? " ".repeat(indent) : "",
			inFlow,
			options: {
				blockQuote: true,
				lineWidth: -1
			}
		});
		switch (source[0]) {
			case "|":
			case ">":
				setBlockScalarValue(token, source);
				break;
			case "\"":
				setFlowScalarValue(token, source, "double-quoted-scalar");
				break;
			case "'":
				setFlowScalarValue(token, source, "single-quoted-scalar");
				break;
			default: setFlowScalarValue(token, source, "scalar");
		}
	}
	function setBlockScalarValue(token, source) {
		const he = source.indexOf("\n");
		const head = source.substring(0, he);
		const body = source.substring(he + 1) + "\n";
		if (token.type === "block-scalar") {
			const header = token.props[0];
			if (header.type !== "block-scalar-header") throw new Error("Invalid block scalar header");
			header.source = head;
			token.source = body;
		} else {
			const { offset } = token;
			const indent = "indent" in token ? token.indent : -1;
			const props = [{
				type: "block-scalar-header",
				offset,
				indent,
				source: head
			}];
			if (!addEndtoBlockProps(props, "end" in token ? token.end : void 0)) props.push({
				type: "newline",
				offset: -1,
				indent,
				source: "\n"
			});
			for (const key of Object.keys(token)) if (key !== "type" && key !== "offset") delete token[key];
			Object.assign(token, {
				type: "block-scalar",
				indent,
				props,
				source: body
			});
		}
	}
	/** @returns `true` if last token is a newline */
	function addEndtoBlockProps(props, end) {
		if (end) for (const st of end) switch (st.type) {
			case "space":
			case "comment":
				props.push(st);
				break;
			case "newline":
				props.push(st);
				return true;
		}
		return false;
	}
	function setFlowScalarValue(token, source, type) {
		switch (token.type) {
			case "scalar":
			case "double-quoted-scalar":
			case "single-quoted-scalar":
				token.type = type;
				token.source = source;
				break;
			case "block-scalar": {
				const end = token.props.slice(1);
				let oa = source.length;
				if (token.props[0].type === "block-scalar-header") oa -= token.props[0].source.length;
				for (const tok of end) tok.offset += oa;
				delete token.props;
				Object.assign(token, {
					type,
					source,
					end
				});
				break;
			}
			case "block-map":
			case "block-seq": {
				const nl = {
					type: "newline",
					offset: token.offset + source.length,
					indent: token.indent,
					source: "\n"
				};
				delete token.items;
				Object.assign(token, {
					type,
					source,
					end: [nl]
				});
				break;
			}
			default: {
				const indent = "indent" in token ? token.indent : -1;
				const end = "end" in token && Array.isArray(token.end) ? token.end.filter((st) => st.type === "space" || st.type === "comment" || st.type === "newline") : [];
				for (const key of Object.keys(token)) if (key !== "type" && key !== "offset") delete token[key];
				Object.assign(token, {
					type,
					indent,
					source,
					end
				});
			}
		}
	}
	exports.createScalarToken = createScalarToken;
	exports.resolveAsScalar = resolveAsScalar;
	exports.setScalarValue = setScalarValue;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-stringify.js
var require_cst_stringify = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Stringify a CST document, token, or collection item
	*
	* Fair warning: This applies no validation whatsoever, and
	* simply concatenates the sources in their logical order.
	*/
	var stringify = (cst) => "type" in cst ? stringifyToken(cst) : stringifyItem(cst);
	function stringifyToken(token) {
		switch (token.type) {
			case "block-scalar": {
				let res = "";
				for (const tok of token.props) res += stringifyToken(tok);
				return res + token.source;
			}
			case "block-map":
			case "block-seq": {
				let res = "";
				for (const item of token.items) res += stringifyItem(item);
				return res;
			}
			case "flow-collection": {
				let res = token.start.source;
				for (const item of token.items) res += stringifyItem(item);
				for (const st of token.end) res += st.source;
				return res;
			}
			case "document": {
				let res = stringifyItem(token);
				if (token.end) for (const st of token.end) res += st.source;
				return res;
			}
			default: {
				let res = token.source;
				if ("end" in token && token.end) for (const st of token.end) res += st.source;
				return res;
			}
		}
	}
	function stringifyItem({ start, key, sep, value }) {
		let res = "";
		for (const st of start) res += st.source;
		if (key) res += stringifyToken(key);
		if (sep) for (const st of sep) res += st.source;
		if (value) res += stringifyToken(value);
		return res;
	}
	exports.stringify = stringify;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst-visit.js
var require_cst_visit = /* @__PURE__ */ __commonJSMin(((exports) => {
	var BREAK = Symbol("break visit");
	var SKIP = Symbol("skip children");
	var REMOVE = Symbol("remove item");
	/**
	* Apply a visitor to a CST document or item.
	*
	* Walks through the tree (depth-first) starting from the root, calling a
	* `visitor` function with two arguments when entering each item:
	*   - `item`: The current item, which included the following members:
	*     - `start: SourceToken[]` – Source tokens before the key or value,
	*       possibly including its anchor or tag.
	*     - `key?: Token | null` – Set for pair values. May then be `null`, if
	*       the key before the `:` separator is empty.
	*     - `sep?: SourceToken[]` – Source tokens between the key and the value,
	*       which should include the `:` map value indicator if `value` is set.
	*     - `value?: Token` – The value of a sequence item, or of a map pair.
	*   - `path`: The steps from the root to the current node, as an array of
	*     `['key' | 'value', number]` tuples.
	*
	* The return value of the visitor may be used to control the traversal:
	*   - `undefined` (default): Do nothing and continue
	*   - `visit.SKIP`: Do not visit the children of this token, continue with
	*      next sibling
	*   - `visit.BREAK`: Terminate traversal completely
	*   - `visit.REMOVE`: Remove the current item, then continue with the next one
	*   - `number`: Set the index of the next step. This is useful especially if
	*     the index of the current token has changed.
	*   - `function`: Define the next visitor for this item. After the original
	*     visitor is called on item entry, next visitors are called after handling
	*     a non-empty `key` and when exiting the item.
	*/
	function visit(cst, visitor) {
		if ("type" in cst && cst.type === "document") cst = {
			start: cst.start,
			value: cst.value
		};
		_visit(Object.freeze([]), cst, visitor);
	}
	/** Terminate visit traversal completely */
	visit.BREAK = BREAK;
	/** Do not visit the children of the current item */
	visit.SKIP = SKIP;
	/** Remove the current item */
	visit.REMOVE = REMOVE;
	/** Find the item at `path` from `cst` as the root */
	visit.itemAtPath = (cst, path) => {
		let item = cst;
		for (const [field, index] of path) {
			const tok = item?.[field];
			if (tok && "items" in tok) item = tok.items[index];
			else return void 0;
		}
		return item;
	};
	/**
	* Get the immediate parent collection of the item at `path` from `cst` as the root.
	*
	* Throws an error if the collection is not found, which should never happen if the item itself exists.
	*/
	visit.parentCollection = (cst, path) => {
		const parent = visit.itemAtPath(cst, path.slice(0, -1));
		const field = path[path.length - 1][0];
		const coll = parent?.[field];
		if (coll && "items" in coll) return coll;
		throw new Error("Parent collection not found");
	};
	function _visit(path, item, visitor) {
		let ctrl = visitor(item, path);
		if (typeof ctrl === "symbol") return ctrl;
		for (const field of ["key", "value"]) {
			const token = item[field];
			if (token && "items" in token) {
				for (let i = 0; i < token.items.length; ++i) {
					const ci = _visit(Object.freeze(path.concat([[field, i]])), token.items[i], visitor);
					if (typeof ci === "number") i = ci - 1;
					else if (ci === BREAK) return BREAK;
					else if (ci === REMOVE) {
						token.items.splice(i, 1);
						i -= 1;
					}
				}
				if (typeof ctrl === "function" && field === "key") ctrl = ctrl(item, path);
			}
		}
		return typeof ctrl === "function" ? ctrl(item, path) : ctrl;
	}
	exports.visit = visit;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/cst.js
var require_cst = /* @__PURE__ */ __commonJSMin(((exports) => {
	var cstScalar = require_cst_scalar();
	var cstStringify = require_cst_stringify();
	var cstVisit = require_cst_visit();
	/** The byte order mark */
	var BOM = "﻿";
	/** Start of doc-mode */
	var DOCUMENT = "";
	/** Unexpected end of flow-mode */
	var FLOW_END = "";
	/** Next token is a scalar value */
	var SCALAR = "";
	/** @returns `true` if `token` is a flow or block collection */
	var isCollection = (token) => !!token && "items" in token;
	/** @returns `true` if `token` is a flow or block scalar; not an alias */
	var isScalar = (token) => !!token && (token.type === "scalar" || token.type === "single-quoted-scalar" || token.type === "double-quoted-scalar" || token.type === "block-scalar");
	/* istanbul ignore next */
	/** Get a printable representation of a lexer token */
	function prettyToken(token) {
		switch (token) {
			case BOM: return "<BOM>";
			case DOCUMENT: return "<DOC>";
			case FLOW_END: return "<FLOW_END>";
			case SCALAR: return "<SCALAR>";
			default: return JSON.stringify(token);
		}
	}
	/** Identify the type of a lexer token. May return `null` for unknown tokens. */
	function tokenType(source) {
		switch (source) {
			case BOM: return "byte-order-mark";
			case DOCUMENT: return "doc-mode";
			case FLOW_END: return "flow-error-end";
			case SCALAR: return "scalar";
			case "---": return "doc-start";
			case "...": return "doc-end";
			case "":
			case "\n":
			case "\r\n": return "newline";
			case "-": return "seq-item-ind";
			case "?": return "explicit-key-ind";
			case ":": return "map-value-ind";
			case "{": return "flow-map-start";
			case "}": return "flow-map-end";
			case "[": return "flow-seq-start";
			case "]": return "flow-seq-end";
			case ",": return "comma";
		}
		switch (source[0]) {
			case " ":
			case "	": return "space";
			case "#": return "comment";
			case "%": return "directive-line";
			case "*": return "alias";
			case "&": return "anchor";
			case "!": return "tag";
			case "'": return "single-quoted-scalar";
			case "\"": return "double-quoted-scalar";
			case "|":
			case ">": return "block-scalar-header";
		}
		return null;
	}
	exports.createScalarToken = cstScalar.createScalarToken;
	exports.resolveAsScalar = cstScalar.resolveAsScalar;
	exports.setScalarValue = cstScalar.setScalarValue;
	exports.stringify = cstStringify.stringify;
	exports.visit = cstVisit.visit;
	exports.BOM = BOM;
	exports.DOCUMENT = DOCUMENT;
	exports.FLOW_END = FLOW_END;
	exports.SCALAR = SCALAR;
	exports.isCollection = isCollection;
	exports.isScalar = isScalar;
	exports.prettyToken = prettyToken;
	exports.tokenType = tokenType;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/lexer.js
var require_lexer = /* @__PURE__ */ __commonJSMin(((exports) => {
	var cst = require_cst();
	function isEmpty(ch) {
		switch (ch) {
			case void 0:
			case " ":
			case "\n":
			case "\r":
			case "	": return true;
			default: return false;
		}
	}
	var hexDigits = /* @__PURE__ */ new Set("0123456789ABCDEFabcdef");
	var tagChars = /* @__PURE__ */ new Set("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-#;/?:@&=+$_.!~*'()");
	var flowIndicatorChars = /* @__PURE__ */ new Set(",[]{}");
	var invalidAnchorChars = /* @__PURE__ */ new Set(" ,[]{}\n\r	");
	var isNotAnchorChar = (ch) => !ch || invalidAnchorChars.has(ch);
	/**
	* Splits an input string into lexical tokens, i.e. smaller strings that are
	* easily identifiable by `tokens.tokenType()`.
	*
	* Lexing starts always in a "stream" context. Incomplete input may be buffered
	* until a complete token can be emitted.
	*
	* In addition to slices of the original input, the following control characters
	* may also be emitted:
	*
	* - `\x02` (Start of Text): A document starts with the next token
	* - `\x18` (Cancel): Unexpected end of flow-mode (indicates an error)
	* - `\x1f` (Unit Separator): Next token is a scalar value
	* - `\u{FEFF}` (Byte order mark): Emitted separately outside documents
	*/
	var Lexer = class {
		constructor() {
			/**
			* Flag indicating whether the end of the current buffer marks the end of
			* all input
			*/
			this.atEnd = false;
			/**
			* Explicit indent set in block scalar header, as an offset from the current
			* minimum indent, so e.g. set to 1 from a header `|2+`. Set to -1 if not
			* explicitly set.
			*/
			this.blockScalarIndent = -1;
			/**
			* Block scalars that include a + (keep) chomping indicator in their header
			* include trailing empty lines, which are otherwise excluded from the
			* scalar's contents.
			*/
			this.blockScalarKeep = false;
			/** Current input */
			this.buffer = "";
			/**
			* Flag noting whether the map value indicator : can immediately follow this
			* node within a flow context.
			*/
			this.flowKey = false;
			/** Count of surrounding flow collection levels. */
			this.flowLevel = 0;
			/**
			* Minimum level of indentation required for next lines to be parsed as a
			* part of the current scalar value.
			*/
			this.indentNext = 0;
			/** Indentation level of the current line. */
			this.indentValue = 0;
			/** Position of the next \n character. */
			this.lineEndPos = null;
			/** Stores the state of the lexer if reaching the end of incpomplete input */
			this.next = null;
			/** A pointer to `buffer`; the current position of the lexer. */
			this.pos = 0;
		}
		/**
		* Generate YAML tokens from the `source` string. If `incomplete`,
		* a part of the last line may be left as a buffer for the next call.
		*
		* @returns A generator of lexical tokens
		*/
		*lex(source, incomplete = false) {
			if (source) {
				if (typeof source !== "string") throw TypeError("source is not a string");
				this.buffer = this.buffer ? this.buffer + source : source;
				this.lineEndPos = null;
			}
			this.atEnd = !incomplete;
			let next = this.next ?? "stream";
			while (next && (incomplete || this.hasChars(1))) next = yield* this.parseNext(next);
		}
		atLineEnd() {
			let i = this.pos;
			let ch = this.buffer[i];
			while (ch === " " || ch === "	") ch = this.buffer[++i];
			if (!ch || ch === "#" || ch === "\n") return true;
			if (ch === "\r") return this.buffer[i + 1] === "\n";
			return false;
		}
		charAt(n) {
			return this.buffer[this.pos + n];
		}
		continueScalar(offset) {
			let ch = this.buffer[offset];
			if (this.indentNext > 0) {
				let indent = 0;
				while (ch === " ") ch = this.buffer[++indent + offset];
				if (ch === "\r") {
					const next = this.buffer[indent + offset + 1];
					if (next === "\n" || !next && !this.atEnd) return offset + indent + 1;
				}
				return ch === "\n" || indent >= this.indentNext || !ch && !this.atEnd ? offset + indent : -1;
			}
			if (ch === "-" || ch === ".") {
				const dt = this.buffer.substr(offset, 3);
				if ((dt === "---" || dt === "...") && isEmpty(this.buffer[offset + 3])) return -1;
			}
			return offset;
		}
		getLine() {
			let end = this.lineEndPos;
			if (typeof end !== "number" || end !== -1 && end < this.pos) {
				end = this.buffer.indexOf("\n", this.pos);
				this.lineEndPos = end;
			}
			if (end === -1) return this.atEnd ? this.buffer.substring(this.pos) : null;
			if (this.buffer[end - 1] === "\r") end -= 1;
			return this.buffer.substring(this.pos, end);
		}
		hasChars(n) {
			return this.pos + n <= this.buffer.length;
		}
		setNext(state) {
			this.buffer = this.buffer.substring(this.pos);
			this.pos = 0;
			this.lineEndPos = null;
			this.next = state;
			return null;
		}
		peek(n) {
			return this.buffer.substr(this.pos, n);
		}
		*parseNext(next) {
			switch (next) {
				case "stream": return yield* this.parseStream();
				case "line-start": return yield* this.parseLineStart();
				case "block-start": return yield* this.parseBlockStart();
				case "doc": return yield* this.parseDocument();
				case "flow": return yield* this.parseFlowCollection();
				case "quoted-scalar": return yield* this.parseQuotedScalar();
				case "block-scalar": return yield* this.parseBlockScalar();
				case "plain-scalar": return yield* this.parsePlainScalar();
			}
		}
		*parseStream() {
			let line = this.getLine();
			if (line === null) return this.setNext("stream");
			if (line[0] === cst.BOM) {
				yield* this.pushCount(1);
				line = line.substring(1);
			}
			if (line[0] === "%") {
				let dirEnd = line.length;
				let cs = line.indexOf("#");
				while (cs !== -1) {
					const ch = line[cs - 1];
					if (ch === " " || ch === "	") {
						dirEnd = cs - 1;
						break;
					} else cs = line.indexOf("#", cs + 1);
				}
				while (true) {
					const ch = line[dirEnd - 1];
					if (ch === " " || ch === "	") dirEnd -= 1;
					else break;
				}
				const n = (yield* this.pushCount(dirEnd)) + (yield* this.pushSpaces(true));
				yield* this.pushCount(line.length - n);
				this.pushNewline();
				return "stream";
			}
			if (this.atLineEnd()) {
				const sp = yield* this.pushSpaces(true);
				yield* this.pushCount(line.length - sp);
				yield* this.pushNewline();
				return "stream";
			}
			yield cst.DOCUMENT;
			return yield* this.parseLineStart();
		}
		*parseLineStart() {
			const ch = this.charAt(0);
			if (!ch && !this.atEnd) return this.setNext("line-start");
			if (ch === "-" || ch === ".") {
				if (!this.atEnd && !this.hasChars(4)) return this.setNext("line-start");
				const s = this.peek(3);
				if ((s === "---" || s === "...") && isEmpty(this.charAt(3))) {
					yield* this.pushCount(3);
					this.indentValue = 0;
					this.indentNext = 0;
					return s === "---" ? "doc" : "stream";
				}
			}
			this.indentValue = yield* this.pushSpaces(false);
			if (this.indentNext > this.indentValue && !isEmpty(this.charAt(1))) this.indentNext = this.indentValue;
			return yield* this.parseBlockStart();
		}
		*parseBlockStart() {
			const [ch0, ch1] = this.peek(2);
			if (!ch1 && !this.atEnd) return this.setNext("block-start");
			if ((ch0 === "-" || ch0 === "?" || ch0 === ":") && isEmpty(ch1)) {
				const n = (yield* this.pushCount(1)) + (yield* this.pushSpaces(true));
				this.indentNext = this.indentValue + 1;
				this.indentValue += n;
				return "block-start";
			}
			return "doc";
		}
		*parseDocument() {
			yield* this.pushSpaces(true);
			const line = this.getLine();
			if (line === null) return this.setNext("doc");
			let n = yield* this.pushIndicators();
			switch (line[n]) {
				case "#": yield* this.pushCount(line.length - n);
				case void 0:
					yield* this.pushNewline();
					return yield* this.parseLineStart();
				case "{":
				case "[":
					yield* this.pushCount(1);
					this.flowKey = false;
					this.flowLevel = 1;
					return "flow";
				case "}":
				case "]":
					yield* this.pushCount(1);
					return "doc";
				case "*":
					yield* this.pushUntil(isNotAnchorChar);
					return "doc";
				case "\"":
				case "'": return yield* this.parseQuotedScalar();
				case "|":
				case ">":
					n += yield* this.parseBlockScalarHeader();
					n += yield* this.pushSpaces(true);
					yield* this.pushCount(line.length - n);
					yield* this.pushNewline();
					return yield* this.parseBlockScalar();
				default: return yield* this.parsePlainScalar();
			}
		}
		*parseFlowCollection() {
			let nl, sp;
			let indent = -1;
			do {
				nl = yield* this.pushNewline();
				if (nl > 0) {
					sp = yield* this.pushSpaces(false);
					this.indentValue = indent = sp;
				} else sp = 0;
				sp += yield* this.pushSpaces(true);
			} while (nl + sp > 0);
			const line = this.getLine();
			if (line === null) return this.setNext("flow");
			if (indent !== -1 && indent < this.indentNext && line[0] !== "#" || indent === 0 && (line.startsWith("---") || line.startsWith("...")) && isEmpty(line[3])) {
				if (!(indent === this.indentNext - 1 && this.flowLevel === 1 && (line[0] === "]" || line[0] === "}"))) {
					this.flowLevel = 0;
					yield cst.FLOW_END;
					return yield* this.parseLineStart();
				}
			}
			let n = 0;
			while (line[n] === ",") {
				n += yield* this.pushCount(1);
				n += yield* this.pushSpaces(true);
				this.flowKey = false;
			}
			n += yield* this.pushIndicators();
			switch (line[n]) {
				case void 0: return "flow";
				case "#":
					yield* this.pushCount(line.length - n);
					return "flow";
				case "{":
				case "[":
					yield* this.pushCount(1);
					this.flowKey = false;
					this.flowLevel += 1;
					return "flow";
				case "}":
				case "]":
					yield* this.pushCount(1);
					this.flowKey = true;
					this.flowLevel -= 1;
					return this.flowLevel ? "flow" : "doc";
				case "*":
					yield* this.pushUntil(isNotAnchorChar);
					return "flow";
				case "\"":
				case "'":
					this.flowKey = true;
					return yield* this.parseQuotedScalar();
				case ":": {
					const next = this.charAt(1);
					if (this.flowKey || isEmpty(next) || next === ",") {
						this.flowKey = false;
						yield* this.pushCount(1);
						yield* this.pushSpaces(true);
						return "flow";
					}
				}
				default:
					this.flowKey = false;
					return yield* this.parsePlainScalar();
			}
		}
		*parseQuotedScalar() {
			const quote = this.charAt(0);
			let end = this.buffer.indexOf(quote, this.pos + 1);
			if (quote === "'") while (end !== -1 && this.buffer[end + 1] === "'") end = this.buffer.indexOf("'", end + 2);
			else while (end !== -1) {
				let n = 0;
				while (this.buffer[end - 1 - n] === "\\") n += 1;
				if (n % 2 === 0) break;
				end = this.buffer.indexOf("\"", end + 1);
			}
			const qb = this.buffer.substring(0, end);
			let nl = qb.indexOf("\n", this.pos);
			if (nl !== -1) {
				while (nl !== -1) {
					const cs = this.continueScalar(nl + 1);
					if (cs === -1) break;
					nl = qb.indexOf("\n", cs);
				}
				if (nl !== -1) end = nl - (qb[nl - 1] === "\r" ? 2 : 1);
			}
			if (end === -1) {
				if (!this.atEnd) return this.setNext("quoted-scalar");
				end = this.buffer.length;
			}
			yield* this.pushToIndex(end + 1, false);
			return this.flowLevel ? "flow" : "doc";
		}
		*parseBlockScalarHeader() {
			this.blockScalarIndent = -1;
			this.blockScalarKeep = false;
			let i = this.pos;
			while (true) {
				const ch = this.buffer[++i];
				if (ch === "+") this.blockScalarKeep = true;
				else if (ch > "0" && ch <= "9") this.blockScalarIndent = Number(ch) - 1;
				else if (ch !== "-") break;
			}
			return yield* this.pushUntil((ch) => isEmpty(ch) || ch === "#");
		}
		*parseBlockScalar() {
			let nl = this.pos - 1;
			let indent = 0;
			let ch;
			loop: for (let i = this.pos; ch = this.buffer[i]; ++i) switch (ch) {
				case " ":
					indent += 1;
					break;
				case "\n":
					nl = i;
					indent = 0;
					break;
				case "\r": {
					const next = this.buffer[i + 1];
					if (!next && !this.atEnd) return this.setNext("block-scalar");
					if (next === "\n") break;
				}
				default: break loop;
			}
			if (!ch && !this.atEnd) return this.setNext("block-scalar");
			if (indent >= this.indentNext) {
				if (this.blockScalarIndent === -1) this.indentNext = indent;
				else this.indentNext = this.blockScalarIndent + (this.indentNext === 0 ? 1 : this.indentNext);
				do {
					const cs = this.continueScalar(nl + 1);
					if (cs === -1) break;
					nl = this.buffer.indexOf("\n", cs);
				} while (nl !== -1);
				if (nl === -1) {
					if (!this.atEnd) return this.setNext("block-scalar");
					nl = this.buffer.length;
				}
			}
			let i = nl + 1;
			ch = this.buffer[i];
			while (ch === " ") ch = this.buffer[++i];
			if (ch === "	") {
				while (ch === "	" || ch === " " || ch === "\r" || ch === "\n") ch = this.buffer[++i];
				nl = i - 1;
			} else if (!this.blockScalarKeep) do {
				let i = nl - 1;
				let ch = this.buffer[i];
				if (ch === "\r") ch = this.buffer[--i];
				const lastChar = i;
				while (ch === " ") ch = this.buffer[--i];
				if (ch === "\n" && i >= this.pos && i + 1 + indent > lastChar) nl = i;
				else break;
			} while (true);
			yield cst.SCALAR;
			yield* this.pushToIndex(nl + 1, true);
			return yield* this.parseLineStart();
		}
		*parsePlainScalar() {
			const inFlow = this.flowLevel > 0;
			let end = this.pos - 1;
			let i = this.pos - 1;
			let ch;
			while (ch = this.buffer[++i]) if (ch === ":") {
				const next = this.buffer[i + 1];
				if (isEmpty(next) || inFlow && flowIndicatorChars.has(next)) break;
				end = i;
			} else if (isEmpty(ch)) {
				let next = this.buffer[i + 1];
				if (ch === "\r") {
					if (next === "\n") {
						i += 1;
						ch = "\n";
						next = this.buffer[i + 1];
					} else end = i;
				}
				if (next === "#" || inFlow && flowIndicatorChars.has(next)) break;
				if (ch === "\n") {
					const cs = this.continueScalar(i + 1);
					if (cs === -1) break;
					i = Math.max(i, cs - 2);
				}
			} else {
				if (inFlow && flowIndicatorChars.has(ch)) break;
				end = i;
			}
			if (!ch && !this.atEnd) return this.setNext("plain-scalar");
			yield cst.SCALAR;
			yield* this.pushToIndex(end + 1, true);
			return inFlow ? "flow" : "doc";
		}
		*pushCount(n) {
			if (n > 0) {
				yield this.buffer.substr(this.pos, n);
				this.pos += n;
				return n;
			}
			return 0;
		}
		*pushToIndex(i, allowEmpty) {
			const s = this.buffer.slice(this.pos, i);
			if (s) {
				yield s;
				this.pos += s.length;
				return s.length;
			} else if (allowEmpty) yield "";
			return 0;
		}
		*pushIndicators() {
			let n = 0;
			loop: while (true) {
				switch (this.charAt(0)) {
					case "!":
						n += yield* this.pushTag();
						n += yield* this.pushSpaces(true);
						continue loop;
					case "&":
						n += yield* this.pushUntil(isNotAnchorChar);
						n += yield* this.pushSpaces(true);
						continue loop;
					case "-":
					case "?":
					case ":": {
						const inFlow = this.flowLevel > 0;
						const ch1 = this.charAt(1);
						if (isEmpty(ch1) || inFlow && flowIndicatorChars.has(ch1)) {
							if (!inFlow) this.indentNext = this.indentValue + 1;
							else if (this.flowKey) this.flowKey = false;
							n += yield* this.pushCount(1);
							n += yield* this.pushSpaces(true);
							continue loop;
						}
					}
				}
				break loop;
			}
			return n;
		}
		*pushTag() {
			if (this.charAt(1) === "<") {
				let i = this.pos + 2;
				let ch = this.buffer[i];
				while (!isEmpty(ch) && ch !== ">") ch = this.buffer[++i];
				return yield* this.pushToIndex(ch === ">" ? i + 1 : i, false);
			} else {
				let i = this.pos + 1;
				let ch = this.buffer[i];
				while (ch) if (tagChars.has(ch)) ch = this.buffer[++i];
				else if (ch === "%" && hexDigits.has(this.buffer[i + 1]) && hexDigits.has(this.buffer[i + 2])) ch = this.buffer[i += 3];
				else break;
				return yield* this.pushToIndex(i, false);
			}
		}
		*pushNewline() {
			const ch = this.buffer[this.pos];
			if (ch === "\n") return yield* this.pushCount(1);
			else if (ch === "\r" && this.charAt(1) === "\n") return yield* this.pushCount(2);
			else return 0;
		}
		*pushSpaces(allowTabs) {
			let i = this.pos - 1;
			let ch;
			do
				ch = this.buffer[++i];
			while (ch === " " || allowTabs && ch === "	");
			const n = i - this.pos;
			if (n > 0) {
				yield this.buffer.substr(this.pos, n);
				this.pos = i;
			}
			return n;
		}
		*pushUntil(test) {
			let i = this.pos;
			let ch = this.buffer[i];
			while (!test(ch)) ch = this.buffer[++i];
			return yield* this.pushToIndex(i, false);
		}
	};
	exports.Lexer = Lexer;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/line-counter.js
var require_line_counter = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Tracks newlines during parsing in order to provide an efficient API for
	* determining the one-indexed `{ line, col }` position for any offset
	* within the input.
	*/
	var LineCounter = class {
		constructor() {
			this.lineStarts = [];
			/**
			* Should be called in ascending order. Otherwise, call
			* `lineCounter.lineStarts.sort()` before calling `linePos()`.
			*/
			this.addNewLine = (offset) => this.lineStarts.push(offset);
			/**
			* Performs a binary search and returns the 1-indexed { line, col }
			* position of `offset`. If `line === 0`, `addNewLine` has never been
			* called or `offset` is before the first known newline.
			*/
			this.linePos = (offset) => {
				let low = 0;
				let high = this.lineStarts.length;
				while (low < high) {
					const mid = low + high >> 1;
					if (this.lineStarts[mid] < offset) low = mid + 1;
					else high = mid;
				}
				if (this.lineStarts[low] === offset) return {
					line: low + 1,
					col: 1
				};
				if (low === 0) return {
					line: 0,
					col: offset
				};
				const start = this.lineStarts[low - 1];
				return {
					line: low,
					col: offset - start + 1
				};
			};
		}
	};
	exports.LineCounter = LineCounter;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/parse/parser.js
var require_parser = /* @__PURE__ */ __commonJSMin(((exports) => {
	var node_process = __require("process");
	var cst = require_cst();
	var lexer = require_lexer();
	function includesToken(list, type) {
		for (let i = 0; i < list.length; ++i) if (list[i].type === type) return true;
		return false;
	}
	function findNonEmptyIndex(list) {
		for (let i = 0; i < list.length; ++i) switch (list[i].type) {
			case "space":
			case "comment":
			case "newline": break;
			default: return i;
		}
		return -1;
	}
	function isFlowToken(token) {
		switch (token?.type) {
			case "alias":
			case "scalar":
			case "single-quoted-scalar":
			case "double-quoted-scalar":
			case "flow-collection": return true;
			default: return false;
		}
	}
	function getPrevProps(parent) {
		switch (parent.type) {
			case "document": return parent.start;
			case "block-map": {
				const it = parent.items[parent.items.length - 1];
				return it.sep ?? it.start;
			}
			case "block-seq": return parent.items[parent.items.length - 1].start;
			/* istanbul ignore next should not happen */
			default: return [];
		}
	}
	/** Note: May modify input array */
	function getFirstKeyStartProps(prev) {
		if (prev.length === 0) return [];
		let i = prev.length;
		loop: while (--i >= 0) switch (prev[i].type) {
			case "doc-start":
			case "explicit-key-ind":
			case "map-value-ind":
			case "seq-item-ind":
			case "newline": break loop;
		}
		while (prev[++i]?.type === "space");
		return prev.splice(i, prev.length);
	}
	function arrayPushArray(target, source) {
		if (source.length < 1e5) Array.prototype.push.apply(target, source);
		else for (let i = 0; i < source.length; ++i) target.push(source[i]);
	}
	function fixFlowSeqItems(fc) {
		if (fc.start.type === "flow-seq-start") {
			for (const it of fc.items) if (it.sep && !it.value && !includesToken(it.start, "explicit-key-ind") && !includesToken(it.sep, "map-value-ind")) {
				if (it.key) it.value = it.key;
				delete it.key;
				if (isFlowToken(it.value)) {
					if (it.value.end) arrayPushArray(it.value.end, it.sep);
					else it.value.end = it.sep;
				} else arrayPushArray(it.start, it.sep);
				delete it.sep;
			}
		}
	}
	/**
	* A YAML concrete syntax tree (CST) parser
	*
	* ```ts
	* const src: string = ...
	* for (const token of new Parser().parse(src)) {
	*   // token: Token
	* }
	* ```
	*
	* To use the parser with a user-provided lexer:
	*
	* ```ts
	* function* parse(source: string, lexer: Lexer) {
	*   const parser = new Parser()
	*   for (const lexeme of lexer.lex(source))
	*     yield* parser.next(lexeme)
	*   yield* parser.end()
	* }
	*
	* const src: string = ...
	* const lexer = new Lexer()
	* for (const token of parse(src, lexer)) {
	*   // token: Token
	* }
	* ```
	*/
	var Parser = class {
		/**
		* @param onNewLine - If defined, called separately with the start position of
		*   each new line (in `parse()`, including the start of input).
		*/
		constructor(onNewLine) {
			/** If true, space and sequence indicators count as indentation */
			this.atNewLine = true;
			/** If true, next token is a scalar value */
			this.atScalar = false;
			/** Current indentation level */
			this.indent = 0;
			/** Current offset since the start of parsing */
			this.offset = 0;
			/** On the same line with a block map key */
			this.onKeyLine = false;
			/** Top indicates the node that's currently being built */
			this.stack = [];
			/** The source of the current token, set in parse() */
			this.source = "";
			/** The type of the current token, set in parse() */
			this.type = "";
			this.lexer = new lexer.Lexer();
			this.onNewLine = onNewLine;
		}
		/**
		* Parse `source` as a YAML stream.
		* If `incomplete`, a part of the last line may be left as a buffer for the next call.
		*
		* Errors are not thrown, but yielded as `{ type: 'error', message }` tokens.
		*
		* @returns A generator of tokens representing each directive, document, and other structure.
		*/
		*parse(source, incomplete = false) {
			if (this.onNewLine && this.offset === 0) this.onNewLine(0);
			for (const lexeme of this.lexer.lex(source, incomplete)) yield* this.next(lexeme);
			if (!incomplete) yield* this.end();
		}
		/**
		* Advance the parser by the `source` of one lexical token.
		*/
		*next(source) {
			this.source = source;
			if (node_process.env.LOG_TOKENS) console.log("|", cst.prettyToken(source));
			if (this.atScalar) {
				this.atScalar = false;
				yield* this.step();
				this.offset += source.length;
				return;
			}
			const type = cst.tokenType(source);
			if (!type) {
				const message = `Not a YAML token: ${source}`;
				yield* this.pop({
					type: "error",
					offset: this.offset,
					message,
					source
				});
				this.offset += source.length;
			} else if (type === "scalar") {
				this.atNewLine = false;
				this.atScalar = true;
				this.type = "scalar";
			} else {
				this.type = type;
				yield* this.step();
				switch (type) {
					case "newline":
						this.atNewLine = true;
						this.indent = 0;
						if (this.onNewLine) this.onNewLine(this.offset + source.length);
						break;
					case "space":
						if (this.atNewLine && source[0] === " ") this.indent += source.length;
						break;
					case "explicit-key-ind":
					case "map-value-ind":
					case "seq-item-ind":
						if (this.atNewLine) this.indent += source.length;
						break;
					case "doc-mode":
					case "flow-error-end": return;
					default: this.atNewLine = false;
				}
				this.offset += source.length;
			}
		}
		/** Call at end of input to push out any remaining constructions */
		*end() {
			while (this.stack.length > 0) yield* this.pop();
		}
		get sourceToken() {
			return {
				type: this.type,
				offset: this.offset,
				indent: this.indent,
				source: this.source
			};
		}
		*step() {
			const top = this.peek(1);
			if (this.type === "doc-end" && top?.type !== "doc-end") {
				while (this.stack.length > 0) yield* this.pop();
				this.stack.push({
					type: "doc-end",
					offset: this.offset,
					source: this.source
				});
				return;
			}
			if (!top) return yield* this.stream();
			switch (top.type) {
				case "document": return yield* this.document(top);
				case "alias":
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return yield* this.scalar(top);
				case "block-scalar": return yield* this.blockScalar(top);
				case "block-map": return yield* this.blockMap(top);
				case "block-seq": return yield* this.blockSequence(top);
				case "flow-collection": return yield* this.flowCollection(top);
				case "doc-end": return yield* this.documentEnd(top);
			}
			/* istanbul ignore next should not happen */
			yield* this.pop();
		}
		peek(n) {
			return this.stack[this.stack.length - n];
		}
		*pop(error) {
			const token = error ?? this.stack.pop();
			/* istanbul ignore if should not happen */
			if (!token) yield {
				type: "error",
				offset: this.offset,
				source: "",
				message: "Tried to pop an empty stack"
			};
			else if (this.stack.length === 0) yield token;
			else {
				const top = this.peek(1);
				if (token.type === "block-scalar") token.indent = "indent" in top ? top.indent : 0;
				else if (token.type === "flow-collection" && top.type === "document") token.indent = 0;
				if (token.type === "flow-collection") fixFlowSeqItems(token);
				switch (top.type) {
					case "document":
						top.value = token;
						break;
					case "block-scalar":
						top.props.push(token);
						break;
					case "block-map": {
						const it = top.items[top.items.length - 1];
						if (it.value) {
							top.items.push({
								start: [],
								key: token,
								sep: []
							});
							this.onKeyLine = true;
							return;
						} else if (it.sep) it.value = token;
						else {
							Object.assign(it, {
								key: token,
								sep: []
							});
							this.onKeyLine = !it.explicitKey;
							return;
						}
						break;
					}
					case "block-seq": {
						const it = top.items[top.items.length - 1];
						if (it.value) top.items.push({
							start: [],
							value: token
						});
						else it.value = token;
						break;
					}
					case "flow-collection": {
						const it = top.items[top.items.length - 1];
						if (!it || it.value) top.items.push({
							start: [],
							key: token,
							sep: []
						});
						else if (it.sep) it.value = token;
						else Object.assign(it, {
							key: token,
							sep: []
						});
						return;
					}
					/* istanbul ignore next should not happen */
					default:
						yield* this.pop();
						yield* this.pop(token);
				}
				if ((top.type === "document" || top.type === "block-map" || top.type === "block-seq") && (token.type === "block-map" || token.type === "block-seq")) {
					const last = token.items[token.items.length - 1];
					if (last && !last.sep && !last.value && last.start.length > 0 && findNonEmptyIndex(last.start) === -1 && (token.indent === 0 || last.start.every((st) => st.type !== "comment" || st.indent < token.indent))) {
						if (top.type === "document") top.end = last.start;
						else top.items.push({ start: last.start });
						token.items.splice(-1, 1);
					}
				}
			}
		}
		*stream() {
			switch (this.type) {
				case "directive-line":
					yield {
						type: "directive",
						offset: this.offset,
						source: this.source
					};
					return;
				case "byte-order-mark":
				case "space":
				case "comment":
				case "newline":
					yield this.sourceToken;
					return;
				case "doc-mode":
				case "doc-start": {
					const doc = {
						type: "document",
						offset: this.offset,
						start: []
					};
					if (this.type === "doc-start") doc.start.push(this.sourceToken);
					this.stack.push(doc);
					return;
				}
			}
			yield {
				type: "error",
				offset: this.offset,
				message: `Unexpected ${this.type} token in YAML stream`,
				source: this.source
			};
		}
		*document(doc) {
			if (doc.value) return yield* this.lineEnd(doc);
			switch (this.type) {
				case "doc-start":
					if (findNonEmptyIndex(doc.start) !== -1) {
						yield* this.pop();
						yield* this.step();
					} else doc.start.push(this.sourceToken);
					return;
				case "anchor":
				case "tag":
				case "space":
				case "comment":
				case "newline":
					doc.start.push(this.sourceToken);
					return;
			}
			const bv = this.startBlockValue(doc);
			if (bv) this.stack.push(bv);
			else yield {
				type: "error",
				offset: this.offset,
				message: `Unexpected ${this.type} token in YAML document`,
				source: this.source
			};
		}
		*scalar(scalar) {
			if (this.type === "map-value-ind") {
				const start = getFirstKeyStartProps(getPrevProps(this.peek(2)));
				let sep;
				if (scalar.end) {
					sep = scalar.end;
					sep.push(this.sourceToken);
					delete scalar.end;
				} else sep = [this.sourceToken];
				const map = {
					type: "block-map",
					offset: scalar.offset,
					indent: scalar.indent,
					items: [{
						start,
						key: scalar,
						sep
					}]
				};
				this.onKeyLine = true;
				this.stack[this.stack.length - 1] = map;
			} else yield* this.lineEnd(scalar);
		}
		*blockScalar(scalar) {
			switch (this.type) {
				case "space":
				case "comment":
				case "newline":
					scalar.props.push(this.sourceToken);
					return;
				case "scalar":
					scalar.source = this.source;
					this.atNewLine = true;
					this.indent = 0;
					if (this.onNewLine) {
						let nl = this.source.indexOf("\n") + 1;
						while (nl !== 0) {
							this.onNewLine(this.offset + nl);
							nl = this.source.indexOf("\n", nl) + 1;
						}
					}
					yield* this.pop();
					break;
				/* istanbul ignore next should not happen */
				default:
					yield* this.pop();
					yield* this.step();
			}
		}
		*blockMap(map) {
			const it = map.items[map.items.length - 1];
			switch (this.type) {
				case "newline":
					this.onKeyLine = false;
					if (it.value) {
						const end = "end" in it.value ? it.value.end : void 0;
						if ((Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment") end?.push(this.sourceToken);
						else map.items.push({ start: [this.sourceToken] });
					} else if (it.sep) it.sep.push(this.sourceToken);
					else it.start.push(this.sourceToken);
					return;
				case "space":
				case "comment":
					if (it.value) map.items.push({ start: [this.sourceToken] });
					else if (it.sep) it.sep.push(this.sourceToken);
					else {
						if (this.atIndentedComment(it.start, map.indent)) {
							const end = map.items[map.items.length - 2]?.value?.end;
							if (Array.isArray(end)) {
								arrayPushArray(end, it.start);
								end.push(this.sourceToken);
								map.items.pop();
								return;
							}
						}
						it.start.push(this.sourceToken);
					}
					return;
			}
			if (this.indent >= map.indent) {
				const atMapIndent = !this.onKeyLine && this.indent === map.indent;
				const atNextItem = atMapIndent && (it.sep || it.explicitKey) && this.type !== "seq-item-ind";
				let start = [];
				if (atNextItem && it.sep && !it.value) {
					const nl = [];
					for (let i = 0; i < it.sep.length; ++i) {
						const st = it.sep[i];
						switch (st.type) {
							case "newline":
								nl.push(i);
								break;
							case "space": break;
							case "comment":
								if (st.indent > map.indent) nl.length = 0;
								break;
							default: nl.length = 0;
						}
					}
					if (nl.length >= 2) start = it.sep.splice(nl[1]);
				}
				switch (this.type) {
					case "anchor":
					case "tag":
						if (atNextItem || it.value) {
							start.push(this.sourceToken);
							map.items.push({ start });
							this.onKeyLine = true;
						} else if (it.sep) it.sep.push(this.sourceToken);
						else it.start.push(this.sourceToken);
						return;
					case "explicit-key-ind":
						if (!it.sep && !it.explicitKey) {
							it.start.push(this.sourceToken);
							it.explicitKey = true;
						} else if (atNextItem || it.value) {
							start.push(this.sourceToken);
							map.items.push({
								start,
								explicitKey: true
							});
						} else this.stack.push({
							type: "block-map",
							offset: this.offset,
							indent: this.indent,
							items: [{
								start: [this.sourceToken],
								explicitKey: true
							}]
						});
						this.onKeyLine = true;
						return;
					case "map-value-ind":
						if (it.explicitKey) {
							if (!it.sep) {
								if (includesToken(it.start, "newline")) Object.assign(it, {
									key: null,
									sep: [this.sourceToken]
								});
								else {
									const start = getFirstKeyStartProps(it.start);
									this.stack.push({
										type: "block-map",
										offset: this.offset,
										indent: this.indent,
										items: [{
											start,
											key: null,
											sep: [this.sourceToken]
										}]
									});
								}
							} else if (it.value) map.items.push({
								start: [],
								key: null,
								sep: [this.sourceToken]
							});
							else if (includesToken(it.sep, "map-value-ind")) this.stack.push({
								type: "block-map",
								offset: this.offset,
								indent: this.indent,
								items: [{
									start,
									key: null,
									sep: [this.sourceToken]
								}]
							});
							else if (isFlowToken(it.key) && !includesToken(it.sep, "newline")) {
								const start = getFirstKeyStartProps(it.start);
								const key = it.key;
								const sep = it.sep;
								sep.push(this.sourceToken);
								delete it.key;
								delete it.sep;
								this.stack.push({
									type: "block-map",
									offset: this.offset,
									indent: this.indent,
									items: [{
										start,
										key,
										sep
									}]
								});
							} else if (start.length > 0) it.sep = it.sep.concat(start, this.sourceToken);
							else it.sep.push(this.sourceToken);
						} else if (!it.sep) Object.assign(it, {
							key: null,
							sep: [this.sourceToken]
						});
						else if (it.value || atNextItem) map.items.push({
							start,
							key: null,
							sep: [this.sourceToken]
						});
						else if (includesToken(it.sep, "map-value-ind")) this.stack.push({
							type: "block-map",
							offset: this.offset,
							indent: this.indent,
							items: [{
								start: [],
								key: null,
								sep: [this.sourceToken]
							}]
						});
						else it.sep.push(this.sourceToken);
						this.onKeyLine = true;
						return;
					case "alias":
					case "scalar":
					case "single-quoted-scalar":
					case "double-quoted-scalar": {
						const fs = this.flowScalar(this.type);
						if (atNextItem || it.value) {
							map.items.push({
								start,
								key: fs,
								sep: []
							});
							this.onKeyLine = true;
						} else if (it.sep) this.stack.push(fs);
						else {
							Object.assign(it, {
								key: fs,
								sep: []
							});
							this.onKeyLine = true;
						}
						return;
					}
					default: {
						const bv = this.startBlockValue(map);
						if (bv) {
							if (bv.type === "block-seq") {
								if (!it.explicitKey && it.sep && !includesToken(it.sep, "newline")) {
									yield* this.pop({
										type: "error",
										offset: this.offset,
										message: "Unexpected block-seq-ind on same line with key",
										source: this.source
									});
									return;
								}
							} else if (atMapIndent) map.items.push({ start });
							this.stack.push(bv);
							return;
						}
					}
				}
			}
			yield* this.pop();
			yield* this.step();
		}
		*blockSequence(seq) {
			const it = seq.items[seq.items.length - 1];
			switch (this.type) {
				case "newline":
					if (it.value) {
						const end = "end" in it.value ? it.value.end : void 0;
						if ((Array.isArray(end) ? end[end.length - 1] : void 0)?.type === "comment") end?.push(this.sourceToken);
						else seq.items.push({ start: [this.sourceToken] });
					} else it.start.push(this.sourceToken);
					return;
				case "space":
				case "comment":
					if (it.value) seq.items.push({ start: [this.sourceToken] });
					else {
						if (this.atIndentedComment(it.start, seq.indent)) {
							const end = seq.items[seq.items.length - 2]?.value?.end;
							if (Array.isArray(end)) {
								arrayPushArray(end, it.start);
								end.push(this.sourceToken);
								seq.items.pop();
								return;
							}
						}
						it.start.push(this.sourceToken);
					}
					return;
				case "anchor":
				case "tag":
					if (it.value || this.indent <= seq.indent) break;
					it.start.push(this.sourceToken);
					return;
				case "seq-item-ind":
					if (this.indent !== seq.indent) break;
					if (it.value || includesToken(it.start, "seq-item-ind")) seq.items.push({ start: [this.sourceToken] });
					else it.start.push(this.sourceToken);
					return;
			}
			if (this.indent > seq.indent) {
				const bv = this.startBlockValue(seq);
				if (bv) {
					this.stack.push(bv);
					return;
				}
			}
			yield* this.pop();
			yield* this.step();
		}
		*flowCollection(fc) {
			const it = fc.items[fc.items.length - 1];
			if (this.type === "flow-error-end") {
				let top;
				do {
					yield* this.pop();
					top = this.peek(1);
				} while (top?.type === "flow-collection");
			} else if (fc.end.length === 0) {
				switch (this.type) {
					case "comma":
					case "explicit-key-ind":
						if (!it || it.sep) fc.items.push({ start: [this.sourceToken] });
						else it.start.push(this.sourceToken);
						return;
					case "map-value-ind":
						if (!it || it.value) fc.items.push({
							start: [],
							key: null,
							sep: [this.sourceToken]
						});
						else if (it.sep) it.sep.push(this.sourceToken);
						else Object.assign(it, {
							key: null,
							sep: [this.sourceToken]
						});
						return;
					case "space":
					case "comment":
					case "newline":
					case "anchor":
					case "tag":
						if (!it || it.value) fc.items.push({ start: [this.sourceToken] });
						else if (it.sep) it.sep.push(this.sourceToken);
						else it.start.push(this.sourceToken);
						return;
					case "alias":
					case "scalar":
					case "single-quoted-scalar":
					case "double-quoted-scalar": {
						const fs = this.flowScalar(this.type);
						if (!it || it.value) fc.items.push({
							start: [],
							key: fs,
							sep: []
						});
						else if (it.sep) this.stack.push(fs);
						else Object.assign(it, {
							key: fs,
							sep: []
						});
						return;
					}
					case "flow-map-end":
					case "flow-seq-end":
						fc.end.push(this.sourceToken);
						return;
				}
				const bv = this.startBlockValue(fc);
				/* istanbul ignore else should not happen */
				if (bv) this.stack.push(bv);
				else {
					yield* this.pop();
					yield* this.step();
				}
			} else {
				const parent = this.peek(2);
				if (parent.type === "block-map" && (this.type === "map-value-ind" && parent.indent === fc.indent || this.type === "newline" && !parent.items[parent.items.length - 1].sep)) {
					yield* this.pop();
					yield* this.step();
				} else if (this.type === "map-value-ind" && parent.type !== "flow-collection") {
					const start = getFirstKeyStartProps(getPrevProps(parent));
					fixFlowSeqItems(fc);
					const sep = fc.end.splice(1, fc.end.length);
					sep.push(this.sourceToken);
					const map = {
						type: "block-map",
						offset: fc.offset,
						indent: fc.indent,
						items: [{
							start,
							key: fc,
							sep
						}]
					};
					this.onKeyLine = true;
					this.stack[this.stack.length - 1] = map;
				} else yield* this.lineEnd(fc);
			}
		}
		flowScalar(type) {
			if (this.onNewLine) {
				let nl = this.source.indexOf("\n") + 1;
				while (nl !== 0) {
					this.onNewLine(this.offset + nl);
					nl = this.source.indexOf("\n", nl) + 1;
				}
			}
			return {
				type,
				offset: this.offset,
				indent: this.indent,
				source: this.source
			};
		}
		startBlockValue(parent) {
			switch (this.type) {
				case "alias":
				case "scalar":
				case "single-quoted-scalar":
				case "double-quoted-scalar": return this.flowScalar(this.type);
				case "block-scalar-header": return {
					type: "block-scalar",
					offset: this.offset,
					indent: this.indent,
					props: [this.sourceToken],
					source: ""
				};
				case "flow-map-start":
				case "flow-seq-start": return {
					type: "flow-collection",
					offset: this.offset,
					indent: this.indent,
					start: this.sourceToken,
					items: [],
					end: []
				};
				case "seq-item-ind": return {
					type: "block-seq",
					offset: this.offset,
					indent: this.indent,
					items: [{ start: [this.sourceToken] }]
				};
				case "explicit-key-ind": {
					this.onKeyLine = true;
					const start = getFirstKeyStartProps(getPrevProps(parent));
					start.push(this.sourceToken);
					return {
						type: "block-map",
						offset: this.offset,
						indent: this.indent,
						items: [{
							start,
							explicitKey: true
						}]
					};
				}
				case "map-value-ind": {
					this.onKeyLine = true;
					const start = getFirstKeyStartProps(getPrevProps(parent));
					return {
						type: "block-map",
						offset: this.offset,
						indent: this.indent,
						items: [{
							start,
							key: null,
							sep: [this.sourceToken]
						}]
					};
				}
			}
			return null;
		}
		atIndentedComment(start, indent) {
			if (this.type !== "comment") return false;
			if (this.indent <= indent) return false;
			return start.every((st) => st.type === "newline" || st.type === "space");
		}
		*documentEnd(docEnd) {
			if (this.type !== "doc-mode") {
				if (docEnd.end) docEnd.end.push(this.sourceToken);
				else docEnd.end = [this.sourceToken];
				if (this.type === "newline") yield* this.pop();
			}
		}
		*lineEnd(token) {
			switch (this.type) {
				case "comma":
				case "doc-start":
				case "doc-end":
				case "flow-seq-end":
				case "flow-map-end":
				case "map-value-ind":
					yield* this.pop();
					yield* this.step();
					break;
				case "newline": this.onKeyLine = false;
				default:
					if (token.end) token.end.push(this.sourceToken);
					else token.end = [this.sourceToken];
					if (this.type === "newline") yield* this.pop();
			}
		}
	};
	exports.Parser = Parser;
}));
//#endregion
//#region ../node_modules/.pnpm/yaml@2.9.1/node_modules/yaml/dist/public-api.js
var require_public_api = /* @__PURE__ */ __commonJSMin(((exports) => {
	var composer = require_composer();
	var Document = require_Document();
	var errors = require_errors();
	var log = require_log();
	var identity = require_identity();
	var lineCounter = require_line_counter();
	var parser = require_parser();
	function parseOptions(options) {
		const prettyErrors = options.prettyErrors !== false;
		return {
			lineCounter: options.lineCounter || prettyErrors && new lineCounter.LineCounter() || null,
			prettyErrors
		};
	}
	/**
	* Parse the input as a stream of YAML documents.
	*
	* Documents should be separated from each other by `...` or `---` marker lines.
	*
	* @returns If an empty `docs` array is returned, it will be of type
	*   EmptyStream and contain additional stream information. In
	*   TypeScript, you should use `'empty' in docs` as a type guard for it.
	*/
	function parseAllDocuments(source, options = {}) {
		const { lineCounter, prettyErrors } = parseOptions(options);
		const parser$1 = new parser.Parser(lineCounter?.addNewLine);
		const composer$1 = new composer.Composer(options);
		const docs = Array.from(composer$1.compose(parser$1.parse(source)));
		if (prettyErrors && lineCounter) for (const doc of docs) {
			doc.errors.forEach(errors.prettifyError(source, lineCounter));
			doc.warnings.forEach(errors.prettifyError(source, lineCounter));
		}
		if (docs.length > 0) return docs;
		return Object.assign([], { empty: true }, composer$1.streamInfo());
	}
	/** Parse an input string into a single YAML.Document */
	function parseDocument(source, options = {}) {
		const { lineCounter, prettyErrors } = parseOptions(options);
		const parser$1 = new parser.Parser(lineCounter?.addNewLine);
		const composer$1 = new composer.Composer(options);
		let doc = null;
		for (const _doc of composer$1.compose(parser$1.parse(source), true, source.length)) if (!doc) doc = _doc;
		else if (doc.options.logLevel !== "silent") {
			doc.errors.push(new errors.YAMLParseError(_doc.range.slice(0, 2), "MULTIPLE_DOCS", "Source contains multiple documents; please use YAML.parseAllDocuments()"));
			break;
		}
		if (prettyErrors && lineCounter) {
			doc.errors.forEach(errors.prettifyError(source, lineCounter));
			doc.warnings.forEach(errors.prettifyError(source, lineCounter));
		}
		return doc;
	}
	function parse(src, reviver, options) {
		let _reviver = void 0;
		if (typeof reviver === "function") _reviver = reviver;
		else if (options === void 0 && reviver && typeof reviver === "object") options = reviver;
		const doc = parseDocument(src, options);
		if (!doc) return null;
		doc.warnings.forEach((warning) => log.warn(doc.options.logLevel, warning));
		if (doc.errors.length > 0) {
			if (doc.options.logLevel !== "silent") throw doc.errors[0];
			else doc.errors = [];
		}
		return doc.toJS(Object.assign({ reviver: _reviver }, options));
	}
	function stringify(value, replacer, options) {
		let _replacer = null;
		if (typeof replacer === "function" || Array.isArray(replacer)) _replacer = replacer;
		else if (options === void 0 && replacer) options = replacer;
		if (typeof options === "string") options = options.length;
		if (typeof options === "number") {
			const indent = Math.round(options);
			options = indent < 1 ? void 0 : indent > 8 ? { indent: 8 } : { indent };
		}
		if (value === void 0) {
			const { keepUndefined } = options ?? replacer ?? {};
			if (!keepUndefined) return void 0;
		}
		if (identity.isDocument(value) && !_replacer) return value.toString(options);
		return new Document.Document(value, _replacer, options).toString(options);
	}
	exports.parse = parse;
	exports.parseAllDocuments = parseAllDocuments;
	exports.parseDocument = parseDocument;
	exports.stringify = stringify;
}));
//#endregion
//#region src/core/editor/AozoraParser.ts
var import_dist = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	var composer = require_composer();
	var Document = require_Document();
	var Schema = require_Schema();
	var errors = require_errors();
	var Alias = require_Alias();
	var identity = require_identity();
	var Pair = require_Pair();
	var Scalar = require_Scalar();
	var YAMLMap = require_YAMLMap();
	var YAMLSeq = require_YAMLSeq();
	require_cst();
	var lexer = require_lexer();
	var lineCounter = require_line_counter();
	var parser = require_parser();
	var publicApi = require_public_api();
	var visit = require_visit();
	exports.Composer = composer.Composer;
	exports.Document = Document.Document;
	exports.Schema = Schema.Schema;
	exports.YAMLError = errors.YAMLError;
	exports.YAMLParseError = errors.YAMLParseError;
	exports.YAMLWarning = errors.YAMLWarning;
	exports.Alias = Alias.Alias;
	exports.isAlias = identity.isAlias;
	exports.isCollection = identity.isCollection;
	exports.isDocument = identity.isDocument;
	exports.isMap = identity.isMap;
	exports.isNode = identity.isNode;
	exports.isPair = identity.isPair;
	exports.isScalar = identity.isScalar;
	exports.isSeq = identity.isSeq;
	exports.Pair = Pair.Pair;
	exports.Scalar = Scalar.Scalar;
	exports.YAMLMap = YAMLMap.YAMLMap;
	exports.YAMLSeq = YAMLSeq.YAMLSeq;
	exports.Lexer = lexer.Lexer;
	exports.LineCounter = lineCounter.LineCounter;
	exports.Parser = parser.Parser;
	exports.parse = publicApi.parse;
	exports.parseAllDocuments = publicApi.parseAllDocuments;
	exports.parseDocument = publicApi.parseDocument;
	exports.stringify = publicApi.stringify;
	exports.visit = visit.visit;
	exports.visitAsync = visit.visitAsync;
})))());
var SourceToDisplayMap = class {
	mappings;
	constructor(mappings) {
		this.mappings = mappings;
	}
	toDisplayOffset(rawOffset) {
		if (this.mappings.length === 0) return rawOffset;
		let accumulatedDelta = 0;
		for (const m of this.mappings) {
			if (rawOffset < m.rawFrom) return rawOffset + accumulatedDelta;
			if (rawOffset >= m.rawFrom && rawOffset <= m.rawTo) {
				const progress = (rawOffset - m.rawFrom) / Math.max(1, m.rawTo - m.rawFrom);
				return Math.round(m.displayFrom + progress * (m.displayTo - m.displayFrom));
			}
			accumulatedDelta = m.delta;
		}
		return rawOffset + this.mappings[this.mappings.length - 1].delta;
	}
	toRawOffset(displayOffset) {
		if (this.mappings.length === 0) return displayOffset;
		let accumulatedDelta = 0;
		for (const m of this.mappings) {
			if (displayOffset < m.displayFrom) return displayOffset - accumulatedDelta;
			if (displayOffset >= m.displayFrom && displayOffset <= m.displayTo) {
				const progress = (displayOffset - m.displayFrom) / Math.max(1, m.displayTo - m.displayFrom);
				return Math.round(m.rawFrom + progress * (m.rawTo - m.rawFrom));
			}
			accumulatedDelta = m.delta;
		}
		return displayOffset - this.mappings[this.mappings.length - 1].delta;
	}
};
var AozoraParser = class {
	static EXPLICIT_RUBY_RE = /[｜|]([^\n｜|《》<>＜＞]+?)(?:《|<<|＜＜)([^\n《》<>＜＞]+?)(?:》|>>|＞＞)/g;
	static IMPLICIT_KANJI_RUBY_RE = /([一-龠々〆ヵヶ\u3400-\u4dbf\uf900-\ufaff\u30a0-\u30ffA-Za-z0-9]+?)(?:《|<<|＜＜)([^\n《》<>＜＞]+?)(?:》|>>|＞＞)/g;
	static BOUTEN_FOUR_ANGLE_RE = /(?:<{4,}|＜{4,})([^\n<>《》＜＞]+?)(?:>{4,}|＞{4,})/g;
	static BOUTEN_RE = /《《([^》\r\n]+)》》/g;
	static BOUTEN_ALT_RE = /(?:［＃「([^」\r\n]+)」に傍点］|[［\[]＃傍点[］\]]([^\n［］\[\]]+?)[［\[]＃傍点終わり[］\]])/g;
	static RUBY_SAGARI_RE = /〔([^〕\r\n]+)〕/g;
	static TCY_RE = /(?:［＃「([^」\r\n]+)」は縦中横］|[［\[]＃縦中横[］\]]([^\n［］\[\]]+?)[［\[]＃縦中横終わり[］\]])/g;
	static WARICHU_RE = /(?:［＃「([^」\r\n]+)」は割り注］|[［\[]＃割り注[］\]]([^\n［］\[\]]+?)[［\[]＃割り注終わり[］\]]|〔割り注：?([^〕\r\n]+)〕)/g;
	static COMMENT_LINE_RE = /\/\/(.*)$/gm;
	static COMMENT_BLOCK_RE = /%%([^%\r\n]+)%%/g;
	/**
	* Parse text into structured semantic spans with exact raw/display offsets.
	*/
	static parse(rawText) {
		const rawMatches = [];
		let match;
		const boutenFourRe = new RegExp(this.BOUTEN_FOUR_ANGLE_RE);
		while ((match = boutenFourRe.exec(rawText)) !== null) rawMatches.push({
			type: "bouten",
			rawFrom: match.index,
			rawTo: match.index + match[0].length,
			text: match[1]
		});
		const boutenRe = new RegExp(this.BOUTEN_RE);
		while ((match = boutenRe.exec(rawText)) !== null) rawMatches.push({
			type: "bouten",
			rawFrom: match.index,
			rawTo: match.index + match[0].length,
			text: match[1]
		});
		const boutenAltRe = new RegExp(this.BOUTEN_ALT_RE);
		while ((match = boutenAltRe.exec(rawText)) !== null) rawMatches.push({
			type: "bouten",
			rawFrom: match.index,
			rawTo: match.index + match[0].length,
			text: match[1] || match[2]
		});
		const explicitRubyRe = new RegExp(this.EXPLICIT_RUBY_RE);
		while ((match = explicitRubyRe.exec(rawText)) !== null) rawMatches.push({
			type: "ruby",
			rawFrom: match.index,
			rawTo: match.index + match[0].length,
			text: match[1],
			ruby: match[2]
		});
		const implicitRubyRe = new RegExp(this.IMPLICIT_KANJI_RUBY_RE);
		while ((match = implicitRubyRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "ruby",
				rawFrom: start,
				rawTo: end,
				text: match[1],
				ruby: match[2]
			});
		}
		const warichuRe = new RegExp(this.WARICHU_RE);
		while ((match = warichuRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "warichu",
				rawFrom: start,
				rawTo: end,
				text: match[1] || match[2] || match[3] || ""
			});
		}
		const rubySagariRe = new RegExp(this.RUBY_SAGARI_RE);
		while ((match = rubySagariRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "ruby-sagari",
				rawFrom: start,
				rawTo: end,
				text: match[1]
			});
		}
		const tcyRe = new RegExp(this.TCY_RE);
		while ((match = tcyRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "tcy",
				rawFrom: start,
				rawTo: end,
				text: match[1] || match[2] || ""
			});
		}
		const commentBlockRe = new RegExp(this.COMMENT_BLOCK_RE);
		while ((match = commentBlockRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "comment",
				rawFrom: start,
				rawTo: end,
				text: match[1]
			});
		}
		const commentLineRe = new RegExp(this.COMMENT_LINE_RE);
		while ((match = commentLineRe.exec(rawText)) !== null) {
			const start = match.index;
			const end = match.index + match[0].length;
			if (!rawMatches.some((m) => Math.max(start, m.rawFrom) < Math.min(end, m.rawTo))) rawMatches.push({
				type: "comment",
				rawFrom: start,
				rawTo: end,
				text: match[1]
			});
		}
		rawMatches.sort((a, b) => a.rawFrom - b.rawFrom);
		const spans = [];
		const mappings = [];
		let currentRaw = 0;
		let currentDisplay = 0;
		for (const m of rawMatches) {
			if (m.rawFrom > currentRaw) {
				const plainText = rawText.slice(currentRaw, m.rawFrom);
				const len = plainText.length;
				spans.push({
					type: "text",
					text: plainText,
					rawFrom: currentRaw,
					rawTo: m.rawFrom,
					displayFrom: currentDisplay,
					displayTo: currentDisplay + len
				});
				currentDisplay += len;
			}
			const displayLen = (m.type === "comment" ? "" : m.text).length;
			const displayStart = currentDisplay;
			const displayEnd = currentDisplay + displayLen;
			if (m.type === "ruby") spans.push({
				type: "ruby",
				parent: m.text,
				ruby: m.ruby ?? "",
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			else if (m.type === "bouten") spans.push({
				type: "bouten",
				text: m.text,
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			else if (m.type === "ruby-sagari") spans.push({
				type: "ruby-sagari",
				text: m.text,
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			else if (m.type === "tcy") spans.push({
				type: "tcy",
				text: m.text,
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			else if (m.type === "warichu") spans.push({
				type: "warichu",
				text: m.text,
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			else if (m.type === "comment") spans.push({
				type: "comment",
				comment: m.text,
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd
			});
			mappings.push({
				rawFrom: m.rawFrom,
				rawTo: m.rawTo,
				displayFrom: displayStart,
				displayTo: displayEnd,
				delta: displayEnd - m.rawTo
			});
			currentDisplay += displayLen;
			currentRaw = m.rawTo;
		}
		if (currentRaw < rawText.length) {
			const remaining = rawText.slice(currentRaw);
			const len = remaining.length;
			spans.push({
				type: "text",
				text: remaining,
				rawFrom: currentRaw,
				rawTo: rawText.length,
				displayFrom: currentDisplay,
				displayTo: currentDisplay + len
			});
		}
		return {
			spans,
			map: new SourceToDisplayMap(mappings)
		};
	}
	/**
	* Converts raw Aozora text directly to semantic HTML string.
	*/
	static toHtml(rawText) {
		const { spans } = this.parse(rawText);
		return spans.map((s) => {
			switch (s.type) {
				case "text": return escapeHtml(s.text);
				case "ruby": return `<ruby>${escapeHtml(s.parent)}<rt>${escapeHtml(s.ruby)}</rt></ruby>`;
				case "bouten": return `<span class="bouten">${escapeHtml(s.text)}</span>`;
				case "ruby-sagari": return `<span class="ruby-sagari">${escapeHtml(s.text)}</span>`;
			}
		}).join("");
	}
};
function escapeHtml(str) {
	return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
//#endregion
//#region src/core/editor/CharacterHeatmap.ts
var CharacterHeatmapEngine = class CharacterHeatmapEngine {
	static DEFAULT_CHAPTER_REGEX = /^(?:第[一二三四五六七八九十0-9]+[章話節幕]|#+\s+|\bEpisode\s*\d+|\bChapter\s*\d+|プロローグ|エピローグ)/im;
	static DEFAULT_CHUNK_SIZE = 1500;
	/**
	* Splits manuscript text into chapter / episode segments chronologically.
	*/
	segmentText(rawText, options) {
		if (options?.customSegments && options.customSegments.length > 0) return options.customSegments;
		if (!rawText || rawText.trim().length === 0) return [];
		const regex = options?.chapterRegex ?? CharacterHeatmapEngine.DEFAULT_CHAPTER_REGEX;
		const lines = rawText.split("\n");
		const matches = [];
		let currentOffset = 0;
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];
			if (regex.test(line.trim())) matches.push({
				lineIndex: i,
				offset: currentOffset,
				title: line.trim().replace(/^#+\s*/, "")
			});
			currentOffset += line.length + 1;
		}
		if (matches.length === 0) {
			const chunkSize = options?.chunkSize ?? CharacterHeatmapEngine.DEFAULT_CHUNK_SIZE;
			if (rawText.length <= chunkSize) return [{
				id: "ch-1",
				title: "全編",
				chapterIndex: 0,
				text: rawText,
				startOffset: 0,
				endOffset: rawText.length
			}];
			const chunks = [];
			let index = 0;
			for (let offset = 0; offset < rawText.length; offset += chunkSize) {
				const chunkText = rawText.slice(offset, offset + chunkSize);
				chunks.push({
					id: `ch-chunk-${index + 1}`,
					title: `区間 ${index + 1}`,
					chapterIndex: index,
					text: chunkText,
					startOffset: offset,
					endOffset: offset + chunkText.length
				});
				index++;
			}
			return chunks;
		}
		const segments = [];
		if (matches[0].offset > 0) {
			const introText = rawText.slice(0, matches[0].offset);
			if (introText.trim().length > 0) segments.push({
				id: "ch-intro",
				title: "序文・前置き",
				chapterIndex: 0,
				text: introText,
				startOffset: 0,
				endOffset: matches[0].offset
			});
		}
		for (let i = 0; i < matches.length; i++) {
			const match = matches[i];
			const start = match.offset;
			const end = i < matches.length - 1 ? matches[i + 1].offset : rawText.length;
			const chapterText = rawText.slice(start, end);
			segments.push({
				id: `ch-${segments.length + 1}`,
				title: match.title || `第${segments.length + 1}章`,
				chapterIndex: segments.length,
				text: chapterText,
				startOffset: start,
				endOffset: end
			});
		}
		return segments;
	}
	/**
	* Counts occurrences of a target term and its aliases within a given text block.
	*/
	countMentions(text, target) {
		if (!text || !target.name && (!target.aliases || target.aliases.length === 0)) return 0;
		const searchTerms = [target.name, ...target.aliases ?? []].filter(Boolean);
		if (searchTerms.length === 0) return 0;
		const escaped = searchTerms.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
		const regex = new RegExp(escaped.join("|"), "g");
		const matches = text.match(regex);
		return matches ? matches.length : 0;
	}
	/**
	* Analyzes manuscript text to produce complete frequency series across chapters.
	*/
	analyze(rawText, targets, options) {
		const chapters = this.segmentText(rawText, options);
		const seriesList = [];
		for (const target of targets) {
			let totalCount = 0;
			let maxCount = 0;
			let maxChapterTitle = chapters.length > 0 ? chapters[0].title : "-";
			const frequencies = [];
			for (const ch of chapters) {
				const count = this.countMentions(ch.text, target);
				const len = ch.text.length || 1;
				const density = Number((count / len * 1e3).toFixed(2));
				totalCount += count;
				if (count > maxCount) {
					maxCount = count;
					maxChapterTitle = ch.title;
				}
				frequencies.push({
					chapterId: ch.id,
					chapterTitle: ch.title,
					chapterIndex: ch.chapterIndex,
					count,
					density
				});
			}
			seriesList.push({
				target,
				totalCount,
				maxCount,
				maxChapterTitle,
				frequencies
			});
		}
		return {
			chapters,
			series: seriesList,
			totalManuscriptLength: rawText ? rawText.length : 0
		};
	}
	/**
	* Renders a lightweight SVG Sparkline for a character frequency series.
	*/
	renderSvgSparkline(series, options) {
		const width = options?.width ?? 200;
		const height = options?.height ?? 36;
		const padding = options?.padding ?? 4;
		const strokeColor = options?.strokeColor ?? series.target.color ?? "#cfa85c";
		const fillColor = options?.fillColor ?? "rgba(207, 168, 92, 0.15)";
		const strokeWidth = options?.strokeWidth ?? 2;
		const showDots = options?.showDots ?? true;
		const dotRadius = options?.dotRadius ?? 2.5;
		const className = options?.className ?? "character-sparkline";
		const points = series.frequencies;
		const innerWidth = width - padding * 2;
		const innerHeight = height - padding * 2;
		if (points.length === 0) return `<svg class="${className}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg"><line x1="${padding}" y1="${height / 2}" x2="${width - padding}" y2="${height / 2}" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-dasharray="2,2" opacity="0.4"/></svg>`;
		const maxCount = Math.max(...points.map((p) => p.count), 1);
		const coords = points.map((pt, idx) => {
			return {
				x: points.length === 1 ? width / 2 : padding + idx / (points.length - 1) * innerWidth,
				y: height - padding - pt.count / maxCount * innerHeight,
				pt
			};
		});
		let pathD = "";
		let polygonD = "";
		if (coords.length === 1) {
			const { x, y } = coords[0];
			pathD = `M ${padding} ${y} L ${width - padding} ${y}`;
			polygonD = `M ${padding} ${height - padding} L ${padding} ${y} L ${width - padding} ${y} L ${width - padding} ${height - padding} Z`;
		} else {
			pathD = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
			polygonD = `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padding).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(height - padding).toFixed(1)} Z`;
		}
		let dotsSvg = "";
		if (showDots) dotsSvg = coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${dotRadius}" fill="${strokeColor}"><title>${c.pt.chapterTitle}: ${c.pt.count}回 (${c.pt.density}/1,000字)</title></circle>`).join("");
		return `<svg class="${className}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${series.target.name} 出現度推移スパークライン">
      <polygon points="" d="${polygonD}" fill="${fillColor}" />
      <path d="${pathD}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />
      ${dotsSvg}
    </svg>`.replace(/\s+/g, " ").replace(/\s*=\s*/g, "=").trim();
	}
	/**
	* Renders an SVG Heatmap Matrix (Grid) for all character/term series.
	*/
	renderSvgHeatmapMatrix(result, options) {
		const cellWidth = options?.cellWidth ?? 24;
		const cellHeight = options?.cellHeight ?? 18;
		const gap = options?.gap ?? 3;
		const showLabels = options?.showLabels ?? true;
		const maxColor = options?.maxColor ?? "#cfa85c";
		const minColor = options?.minColor ?? "rgba(207, 168, 92, 0.08)";
		const labelWidth = showLabels ? 90 : 0;
		const headerHeight = 20;
		const numCols = result.chapters.length;
		const numRows = result.series.length;
		if (numCols === 0 || numRows === 0) return `<svg width="100" height="30" xmlns="http://www.w3.org/2000/svg"><text x="10" y="20" fill="#888" font-size="12">データなし</text></svg>`;
		const totalWidth = labelWidth + numCols * (cellWidth + gap);
		const totalHeight = headerHeight + numRows * (cellHeight + gap);
		let globalMax = 1;
		for (const s of result.series) for (const f of s.frequencies) if (f.count > globalMax) globalMax = f.count;
		let svg = `<svg class="heatmap-matrix-svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}" xmlns="http://www.w3.org/2000/svg">`;
		result.chapters.forEach((ch, colIdx) => {
			const x = labelWidth + colIdx * (cellWidth + gap) + cellWidth / 2;
			const shortTitle = ch.title.length > 3 ? ch.title.slice(0, 3) : ch.title;
			svg += `<text x="${x}" y="14" font-size="10" fill="var(--text-muted, #888)" text-anchor="middle">${shortTitle}<title>${ch.title}</title></text>`;
		});
		result.series.forEach((s, rowIdx) => {
			const y = headerHeight + rowIdx * (cellHeight + gap);
			if (showLabels) svg += `<text x="${labelWidth - 6}" y="${y + cellHeight / 2 + 3}" font-size="11" fill="var(--text-primary, #e6edf3)" text-anchor="end">${s.target.name}</text>`;
			s.frequencies.forEach((f, colIdx) => {
				const x = labelWidth + colIdx * (cellWidth + gap);
				const opacity = f.count === 0 ? .1 : Math.max(.25, f.count / globalMax);
				const color = f.count === 0 ? minColor : maxColor;
				svg += `<rect x="${x}" y="${y}" width="${cellWidth}" height="${cellHeight}" rx="2" fill="${color}" fill-opacity="${opacity.toFixed(2)}"><title>${s.target.name} - ${f.chapterTitle}: ${f.count}回</title></rect>`;
			});
		});
		svg += `</svg>`;
		return svg;
	}
	/**
	* Renders a sparkline directly onto an HTML Canvas 2D Rendering Context.
	*/
	renderCanvasSparkline(ctx, series, options) {
		const width = options?.width ?? ctx.canvas.width;
		const height = options?.height ?? ctx.canvas.height;
		const padding = options?.padding ?? 4;
		const strokeColor = options?.strokeColor ?? series.target.color ?? "#cfa85c";
		const fillColor = options?.fillColor ?? "rgba(207, 168, 92, 0.15)";
		const strokeWidth = options?.strokeWidth ?? 2;
		const showDots = options?.showDots ?? true;
		const dotRadius = options?.dotRadius ?? 2.5;
		ctx.clearRect(0, 0, width, height);
		const points = series.frequencies;
		if (points.length === 0) {
			ctx.beginPath();
			ctx.setLineDash([2, 2]);
			ctx.strokeStyle = strokeColor;
			ctx.lineWidth = strokeWidth;
			ctx.moveTo(padding, height / 2);
			ctx.lineTo(width - padding, height / 2);
			ctx.stroke();
			ctx.setLineDash([]);
			return;
		}
		const innerWidth = width - padding * 2;
		const innerHeight = height - padding * 2;
		const maxCount = Math.max(...points.map((p) => p.count), 1);
		const coords = points.map((pt, idx) => {
			return {
				x: points.length === 1 ? width / 2 : padding + idx / (points.length - 1) * innerWidth,
				y: height - padding - pt.count / maxCount * innerHeight,
				count: pt.count
			};
		});
		ctx.beginPath();
		if (coords.length === 1) {
			ctx.moveTo(padding, height - padding);
			ctx.lineTo(padding, coords[0].y);
			ctx.lineTo(width - padding, coords[0].y);
			ctx.lineTo(width - padding, height - padding);
		} else {
			ctx.moveTo(coords[0].x, height - padding);
			coords.forEach((c) => ctx.lineTo(c.x, c.y));
			ctx.lineTo(coords[coords.length - 1].x, height - padding);
		}
		ctx.closePath();
		ctx.fillStyle = fillColor;
		ctx.fill();
		ctx.beginPath();
		if (coords.length === 1) {
			ctx.moveTo(padding, coords[0].y);
			ctx.lineTo(width - padding, coords[0].y);
		} else coords.forEach((c, i) => {
			if (i === 0) ctx.moveTo(c.x, c.y);
			else ctx.lineTo(c.x, c.y);
		});
		ctx.strokeStyle = strokeColor;
		ctx.lineWidth = strokeWidth;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		ctx.stroke();
		if (showDots) coords.forEach((c) => {
			ctx.beginPath();
			ctx.arc(c.x, c.y, dotRadius, 0, Math.PI * 2);
			ctx.fillStyle = strokeColor;
			ctx.fill();
		});
	}
};
//#endregion
//#region src/core/causality/NarrativeEventExtractor.ts
var KANJI_DIGITS = {
	"〇": 0,
	"零": 0,
	"一": 1,
	"二": 2,
	"三": 3,
	"四": 4,
	"五": 5,
	"六": 6,
	"七": 7,
	"八": 8,
	"九": 9
};
function toHalfWidthDigits(s) {
	return s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248));
}
/** 漢数字・全角/半角アラビア数字を整数に変換。失敗は null。千以上の位取りは未対応。 */
function parseJapaneseNumeral(s) {
	if (typeof s !== "string") return null;
	const t = toHalfWidthDigits(s.trim());
	if (t === "") return null;
	if (/^[0-9]+$/.test(t)) return parseInt(t, 10);
	if (/^[〇零一二三四五六七八九]+$/.test(t)) {
		let n = 0;
		for (const ch of t) n = n * 10 + KANJI_DIGITS[ch];
		return n;
	}
	if (!/^[〇零一二三四五六七八九十百0-9]+$/.test(t)) return null;
	let total = 0;
	let rest = t;
	const readUnit = (unit, mult) => {
		const idx = rest.indexOf(unit);
		if (idx < 0) return true;
		const head = rest.slice(0, idx);
		let coef = 1;
		if (head !== "") {
			if (head.length !== 1) return false;
			if (/[0-9]/.test(head)) coef = parseInt(head, 10);
			else if (head in KANJI_DIGITS) coef = KANJI_DIGITS[head];
			else return false;
			if (coef === 0) return false;
		}
		total += coef * mult;
		rest = rest.slice(idx + 1);
		return true;
	};
	if (!readUnit("百", 100)) return null;
	if (!readUnit("十", 10)) return null;
	if (rest !== "") {
		if (rest.length !== 1) return null;
		if (/[0-9]/.test(rest)) total += parseInt(rest, 10);
		else if (rest in KANJI_DIGITS) total += KANJI_DIGITS[rest];
		else return null;
	}
	return total;
}
var NUM = "[0-9０-９〇一二三四五六七八九十百]+";
function splitSentences(text) {
	const out = [];
	let start = 0;
	const flush = (end) => {
		let a = start;
		let b = end;
		while (a < b && /\s/.test(text[a])) a++;
		while (b > a && /\s/.test(text[b - 1])) b--;
		if (b > a) out.push({
			from: a,
			to: b,
			text: text.slice(a, b)
		});
	};
	for (let i = 0; i < text.length; i++) {
		const c = text[i];
		if (c === "。" || c === "！" || c === "？") {
			flush(i + 1);
			start = i + 1;
		} else if (c === "\n" || c === "\r") {
			flush(i);
			start = i + 1;
		}
	}
	flush(text.length);
	return out;
}
function findRelativeDays(s) {
	const cands = [];
	let m;
	const reAfter = new RegExp(`(${NUM})日(?:後|あと)`, "g");
	while (m = reAfter.exec(s)) {
		const n = parseJapaneseNumeral(m[1]);
		if (n !== null) cands.push({
			index: m.index,
			days: n
		});
	}
	const reNightDay = new RegExp(`(${NUM})日(${NUM})(?:晩|夜)`, "g");
	while (m = reNightDay.exec(s)) {
		const a = parseJapaneseNumeral(m[1]);
		const b = parseJapaneseNumeral(m[2]);
		if (a !== null && a === b) cands.push({
			index: m.index,
			days: a
		});
	}
	const reNext2 = /翌々日/g;
	while (m = reNext2.exec(s)) cands.push({
		index: m.index,
		days: 2
	});
	const reNext1 = /翌(?:日|朝|晩|夜)/g;
	while (m = reNext1.exec(s)) cands.push({
		index: m.index,
		days: 1
	});
	const reSame = /その(?:夜|晩)|同夜/g;
	while (m = reSame.exec(s)) cands.push({
		index: m.index,
		days: 0
	});
	if (cands.length === 0) return void 0;
	cands.sort((a, b) => a.index - b.index);
	return cands[0].days;
}
var MOON_WORDS = [
	{
		word: "三日月",
		phase: "waxing"
	},
	{
		word: "上弦",
		phase: "waxing"
	},
	{
		word: "新月",
		phase: "new"
	},
	{
		word: "満月",
		phase: "full"
	},
	{
		word: "望月",
		phase: "full"
	},
	{
		word: "十五夜",
		phase: "full"
	},
	{
		word: "十六夜",
		phase: "waning"
	},
	{
		word: "下弦",
		phase: "waning"
	}
];
function findMoon(s) {
	let best = null;
	for (const w of MOON_WORDS) {
		const i = s.indexOf(w.word);
		if (i >= 0 && (best === null || i < best.index)) best = {
			index: i,
			...w
		};
	}
	return best ? {
		phase: best.phase,
		word: best.word
	} : void 0;
}
var MOVE_VERB = /着いた|着く|着き|到着|辿り着|向かっ|向かう|向かい|赴い|発った|出発|旅立|届いた|届く|届き|駆け|走っ|渡っ/;
/** 長い語優先・重複区間なしで出現位置を列挙 */
function findWords(s, words) {
	const sorted = Array.from(new Set(words.filter((w) => w.length > 0))).sort((a, b) => b.length - a.length);
	const used = new Array(s.length).fill(false);
	const hits = [];
	for (const w of sorted) {
		let from = 0;
		for (;;) {
			const i = s.indexOf(w, from);
			if (i < 0) break;
			let free = true;
			for (let k = i; k < i + w.length; k++) if (used[k]) {
				free = false;
				break;
			}
			if (free) {
				for (let k = i; k < i + w.length; k++) used[k] = true;
				hits.push({
					index: i,
					word: w
				});
			}
			from = i + 1;
		}
	}
	return hits.sort((a, b) => a.index - b.index);
}
function extractTravel(s, lex) {
	if (!MOVE_VERB.test(s)) return void 0;
	const travel = {};
	const daysM = new RegExp(`(${NUM})日(?:間)?(?:で|かけて)`).exec(s);
	if (daysM) {
		const n = parseJapaneseNumeral(daysM[1]);
		if (n !== null) travel.days = n;
	}
	const channels = findWords(s, lex.channelWords);
	if (channels.length === 1) {
		const ch = channels[0];
		const after = s.slice(ch.index + ch.word.length);
		if (/^(?:は|が|も)/.test(after)) travel.actor = ch.word;
		else if (/^(?:で|により|を使|に乗)/.test(after)) travel.viaWord = ch.word;
	}
	const locs = findWords(s, lex.locations);
	const froms = [];
	const tos = [];
	for (const loc of locs) {
		const after = s.slice(loc.index + loc.word.length);
		if (/^から/.test(after)) froms.push(loc.word);
		else if (/^(?:に|へ|まで|を目指)/.test(after)) tos.push(loc.word);
		else if (after.startsWith("の")) {
			const tail = after.slice(1);
			if (lex.channelWords.some((c) => c && tail.startsWith(c))) froms.push(loc.word);
		}
	}
	if (froms.length === 1) travel.fromLocation = froms[0];
	if (tos.length === 1) travel.toLocation = tos[0];
	return Object.keys(travel).length > 0 ? travel : void 0;
}
function extractNarrativeEvents(text, chapterId, lexicon) {
	if (typeof text !== "string" || text.length === 0) return [];
	const lex = {
		characters: lexicon?.characters ?? [],
		locations: lexicon?.locations ?? [],
		channelWords: lexicon?.channelWords ?? []
	};
	const events = [];
	for (const sent of splitSentences(text)) {
		const relativeDays = findRelativeDays(sent.text);
		const travel = extractTravel(sent.text, lex);
		const moon = findMoon(sent.text);
		if (relativeDays === void 0 && !travel && !moon) continue;
		const ev = {
			id: `${chapterId}:${sent.from}`,
			chapterId,
			from: sent.from,
			to: sent.to,
			text: sent.text
		};
		if (relativeDays !== void 0) ev.relativeDays = relativeDays;
		if (travel) ev.travel = travel;
		if (moon) ev.moonPhaseMention = moon;
		events.push(ev);
	}
	return events;
}
//#endregion
//#region src/core/causality/StoryTimelineResolver.ts
/**
* StoryTimelineResolver: 章本文の時間表現(relativeDays)を出現順に累積し、
* 章内位置から物語内日数を引ける純関数モジュール。開始日は0。
*/
function resolveStoryTimeline(chapters, lexicon) {
	const marksByChapter = [];
	const endDay = [];
	let cumulative = 0;
	let any = false;
	chapters.forEach((ch) => {
		const marks = [];
		const events = extractNarrativeEvents(ch.content ?? "", ch.id, lexicon);
		for (const ev of events) {
			if (ev.relativeDays === void 0) continue;
			cumulative += ev.relativeDays;
			marks.push({
				from: ev.from,
				day: cumulative
			});
			any = true;
		}
		marksByChapter.push(marks);
		endDay.push(cumulative);
	});
	return {
		hasTemporalInfo: any,
		dayAt(chapterIndex, offset) {
			if (!any) return null;
			if (!Number.isInteger(chapterIndex) || chapterIndex < 0 || chapterIndex >= chapters.length) return null;
			let day = chapterIndex === 0 ? 0 : endDay[chapterIndex - 1];
			for (const m of marksByChapter[chapterIndex]) if (m.from <= offset) day = m.day;
			else break;
			return day;
		}
	};
}
//#endregion
//#region src/core/lore/LedgerBootstrapExtractor.ts
/**
* LedgerBootstrapExtractor
*
* Extracts an initial draft of a worldbuilding / narrative setting ledger
* (characters, chapter appearance matrix, terms of address, timeline markers,
* and foreshadowing hook candidates) from raw Japanese manuscript chapters.
*
* Reuses existing Plotailor modules:
* - CharacterHeatmapEngine (chapter segmentation)
* - CharacterInteractionMatrix (dialogue line extraction & speaker attribution)
* - NarrativeEventExtractor & StoryTimelineResolver (relative days, moon phases, cumulative day)
* - ForeshadowingDistanceAuditor (explicit @plant/@hint/@resolve tag auditing)
* - AozoraParser (Aozora Bunko ruby & markup normalization)
*
* Output structures are compatible with @worldcraft/schema (passthrough schemas)
* and explicitly marked with `status: 'candidate'` plus source citations.
*/
var CHAPTER_HEADER_REGEX = /^(?:［＃[^］]*見出し］\s*)?(?:第[一二三四五六七八九十百0-9]+[章話節幕]|#+\s+|\bEpisode\s*\d+|\bChapter\s*\d+|プロローグ|エピローグ)/im;
var HONORIFIC_SUFFIXES = [
	"閣下",
	"殿下",
	"陛下",
	"様(?![う子々])",
	"さま",
	"殿(?![方])",
	"卿",
	"氏",
	"さん",
	"君",
	"ちゃん"
];
var ROLE_NOUNS = [
	"総督",
	"皇帝",
	"国王",
	"暴君",
	"王様",
	"王",
	"宰相",
	"副官",
	"斥候",
	"従者",
	"兵士",
	"見張り兵",
	"警吏",
	"石工",
	"牧人",
	"下人",
	"老婆",
	"老爺",
	"若い衆",
	"主人",
	"妹",
	"巫女",
	"刺客",
	"黒衣の影"
];
var KATAKANA_STOPWORDS = /* @__PURE__ */ new Set([
	"コンジャンクション",
	"センチメンタリズム",
	"センチメンタル",
	"プロローグ",
	"エピローグ",
	"システム",
	"ドラマ",
	"ページ",
	"タイトル",
	"ルビ",
	"キロ",
	"メートル",
	"パーセント"
]);
var PLACE_SUFFIXES = /[市都城砦門国県山川海島森谷湖村町]/;
var CHARACTER_ACTION_VERB_REGEX = /(?:言った|答えた|問う|問い|叫んだ|呟いた|つぶやいた|笑った|微笑んだ|怒った|激怒した|黙して|黙った|頷いた|うなずいた|歩み寄った|歩いた|走った|見た|眺めた|睨んだ|聞いた|思った|感じた|覚えた|取り出した|握りしめた|躍り出た|飛び上った|立上った|立ち上がった|振り向いた|返した|報いた|言い返した|言い張った|ためら|捕縛された|引き出された|殺された)/;
var NON_TIMELINE_EXCERPT_LIMIT = 48;
function cleanChapterTitle(rawTitle, fallback) {
	return rawTitle.replace(/［＃[^］]*］/g, "").replace(/^#+\s*/, "").trim() || fallback;
}
function stripAozoraToPlain(text) {
	return text.split(/\r?\n/).map((line) => {
		const { spans } = AozoraParser.parse(line);
		return spans.map((s) => {
			if (s.type === "text") return s.text;
			if (s.type === "ruby") return s.parent;
			if (s.type === "bouten") return s.text;
			if (s.type === "ruby-sagari") return s.text;
			if (s.type === "tcy") return s.text;
			if (s.type === "warichu") return s.text;
			return "";
		}).join("");
	}).join("\n");
}
function buildLineExcerpt(lineText, matchText, radius = 24) {
	const trimmed = lineText.trim();
	if (trimmed.length <= NON_TIMELINE_EXCERPT_LIMIT) return trimmed;
	if (!matchText) return `${trimmed.slice(0, NON_TIMELINE_EXCERPT_LIMIT)}…`;
	const idx = trimmed.indexOf(matchText);
	if (idx < 0) return `${trimmed.slice(0, NON_TIMELINE_EXCERPT_LIMIT)}…`;
	const start = Math.max(0, idx - radius);
	const end = Math.min(trimmed.length, idx + matchText.length + radius);
	return `${start > 0 ? "…" : ""}${trimmed.slice(start, end)}${end < trimmed.length ? "…" : ""}`;
}
function escapeRegex(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function segmentInputsIntoChapters(inputs) {
	const heatmap = new CharacterHeatmapEngine();
	const chapters = [];
	let globalIdx = 0;
	for (const input of inputs) {
		const rawText = input.text.replace(/\r\n/g, "\n");
		const rawLines = rawText.split("\n");
		if (rawLines.filter((l) => CHAPTER_HEADER_REGEX.test(l.trim())).length >= 1) {
			const segments = heatmap.segmentText(rawText, { chapterRegex: CHAPTER_HEADER_REGEX });
			for (const seg of segments) {
				const idx = globalIdx++;
				const id = `ch-${idx + 1}`;
				const title = cleanChapterTitle(seg.title, `${input.fileName} (${idx + 1})`);
				const plainText = stripAozoraToPlain(seg.text);
				const startOffset = seg.startOffset;
				const startLine = rawText.slice(0, startOffset).split("\n").length;
				chapters.push({
					id,
					title,
					chapterIndex: idx,
					fileName: input.fileName,
					startOffset,
					startLine,
					rawText: seg.text,
					plainText,
					rawLines: seg.text.split("\n"),
					plainLines: plainText.split("\n")
				});
			}
		} else {
			const idx = globalIdx++;
			const baseName = input.fileName.replace(/\.[^.]+$/, "");
			const plainText = stripAozoraToPlain(rawText);
			chapters.push({
				id: `ch-${idx + 1}`,
				title: baseName || `第${idx + 1}章`,
				chapterIndex: idx,
				fileName: input.fileName,
				startOffset: 0,
				startLine: 1,
				rawText,
				plainText,
				rawLines,
				plainLines: plainText.split("\n")
			});
		}
	}
	return chapters;
}
function discoverCharacterCandidates(chapters, seedCharacters = []) {
	const candidates = /* @__PURE__ */ new Map();
	const ensure = (name) => {
		const existing = candidates.get(name);
		if (existing) return existing;
		const created = {
			name,
			score: 0,
			aliases: /* @__PURE__ */ new Set()
		};
		candidates.set(name, created);
		return created;
	};
	for (const seed of seedCharacters) {
		const s = seed.trim();
		if (s) ensure(s).score += 100;
	}
	const rubyPairRe = /([一-龥々ヶ]{1,8})《([ァ-ヶー]{2,14})》/g;
	const katakanaRe = /[ァ-ヶー]{2,14}/g;
	const honorificRe = new RegExp(`([ァ-ヶー]{2,12}|[一-龥々]{2,5})(?:${HONORIFIC_SUFFIXES.join("|")})`, "g");
	const roleKatakanaRe = new RegExp(`(${ROLE_NOUNS.map(escapeRegex).join("|")})([ァ-ヶー]{2,12})`, "g");
	const katakanaRoleRe = new RegExp(`([ァ-ヶー]{2,12})(${ROLE_NOUNS.map(escapeRegex).join("|")})`, "g");
	for (const ch of chapters) {
		for (const rawLine of ch.rawLines) {
			let m;
			rubyPairRe.lastIndex = 0;
			while ((m = rubyPairRe.exec(rawLine)) !== null) {
				const base = m[1];
				const ruby = m[2];
				if (KATAKANA_STOPWORDS.has(ruby)) continue;
				if (ROLE_NOUNS.includes(base)) {
					const entry = ensure(ruby);
					entry.score += 5;
					entry.role = entry.role ?? base;
					entry.aliases.add(base);
					entry.aliases.add(`${base}${ruby}`);
				}
			}
		}
		for (const line of ch.plainLines) {
			let m;
			roleKatakanaRe.lastIndex = 0;
			while ((m = roleKatakanaRe.exec(line)) !== null) {
				const role = m[1];
				const name = m[2];
				if (KATAKANA_STOPWORDS.has(name)) continue;
				const entry = ensure(name);
				entry.score += 5;
				entry.role = entry.role ?? role;
				entry.aliases.add(`${role}${name}`);
			}
			katakanaRoleRe.lastIndex = 0;
			while ((m = katakanaRoleRe.exec(line)) !== null) {
				const name = m[1];
				const role = m[2];
				if (KATAKANA_STOPWORDS.has(name)) continue;
				const entry = ensure(name);
				entry.score += 5;
				entry.role = entry.role ?? role;
				entry.aliases.add(`${name}${role}`);
			}
			honorificRe.lastIndex = 0;
			while ((m = honorificRe.exec(line)) !== null) {
				const full = m[0];
				const base = m[1];
				if (KATAKANA_STOPWORDS.has(base)) continue;
				if (PLACE_SUFFIXES.test(base.slice(-1)) && !ROLE_NOUNS.includes(base)) continue;
				const entry = ensure(base);
				entry.score += 4;
				entry.aliases.add(full);
			}
			katakanaRe.lastIndex = 0;
			while ((m = katakanaRe.exec(line)) !== null) {
				const tok = m[0];
				if (KATAKANA_STOPWORDS.has(tok) || tok.length < 2) continue;
				const after = line.slice(m.index + tok.length, m.index + tok.length + 14);
				const before = line.slice(Math.max(0, m.index - 6), m.index);
				if (/(?:市|都|城|砦|国|村|町)$/.test(after.slice(0, 2))) continue;
				if (/(?:帝都|都市|王国|星)$/.test(before)) continue;
				const entry = ensure(tok);
				if (/^[はがもをにと]/.test(after) && CHARACTER_ACTION_VERB_REGEX.test(after)) entry.score += 3;
				else if (/^[はがもの]、?/.test(after)) entry.score += 1;
				else entry.score += .3;
			}
			for (const role of ROLE_NOUNS) if (new RegExp(`${escapeRegex(role)}(?=[はがもの]、?)`, "g").test(line)) {
				const afterIdx = line.indexOf(role) + role.length;
				const after = line.slice(afterIdx, afterIdx + 18);
				const entry = ensure(role);
				if (CHARACTER_ACTION_VERB_REGEX.test(after)) entry.score += 3;
				else if (role === "下人" || role === "老婆" || role === "老爺" || role === "王" || role === "暴君") entry.score += 1.5;
				else entry.score += 1;
			}
		}
	}
	const namedAliases = /* @__PURE__ */ new Set();
	for (const c of candidates.values()) if (c.score >= 3) for (const a of c.aliases) namedAliases.add(a);
	const result = [];
	for (const c of candidates.values()) {
		if (c.score < 2) continue;
		if (ROLE_NOUNS.includes(c.name) && namedAliases.has(c.name)) {
			if (c.score < 6) continue;
		}
		result.push(c);
	}
	result.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "ja"));
	return result;
}
function offsetToLineNumber(text, offset) {
	let line = 1;
	const limit = Math.min(offset, text.length);
	for (let i = 0; i < limit; i++) if (text.charCodeAt(i) === 10) line++;
	return line;
}
var ADDITIONAL_TIMELINE_PATTERNS = [
	{
		category: "calendar_or_time",
		regex: /(?:[0-9０-９〇一二三四五六七八九十百]+年[0-9０-９〇一二三四五六七八九十]+月(?:[0-9０-９〇一二三四五六七八九十]+日)?|第[0-9０-９〇一二三四五六七八九十]+月[0-9０-９〇一二三四五六七八九十]+日|[子丑寅卯辰巳午未申酉戌亥]の刻(?:下り|上り)?|二重満月(?:《[^》]+》)?の夜|未明|夜明け|黎明|正午|夕暮れ|暮方|黄昏|深夜|夜半)/g
	},
	{
		category: "duration",
		regex: /(?:[0-9０-９〇一二三四五六七八九十百]+(?:年|ヶ月|か月|週間|日間|時間|分)(?:間|ぶり|まえ|前|後|あと|のうちに|以内)?|四五日前|二三年|夜を徹して|千年の時|千年の古)/g
	},
	{
		category: "sequence",
		regex: /(?:ある日の?暮方|ある日|きょう未明|きょう|今日|昨日|明日|あす|今朝|今夜|今晩|先ほど|さっき|その後|それから|やがて|しばらくして|暫時|同時に|近々|間近)/g
	}
];
function extractTimelineMarkers(chapters, characterNames) {
	const lexicon = {
		characters: characterNames,
		locations: [],
		channelWords: []
	};
	const timeline = resolveStoryTimeline(chapters.map((ch) => ({
		id: ch.id,
		content: ch.plainText
	})), lexicon);
	const entries = [];
	const seenKeys = /* @__PURE__ */ new Set();
	let eventCounter = 0;
	for (let chIdx = 0; chIdx < chapters.length; chIdx++) {
		const ch = chapters[chIdx];
		const narrativeEvents = extractNarrativeEvents(ch.plainText, ch.id, lexicon);
		for (const ev of narrativeEvents) {
			const line = offsetToLineNumber(ch.plainText, ev.from);
			const lineText = ch.plainLines[line - 1] ?? ev.text;
			if (ev.relativeDays !== void 0) {
				const key = `${ch.id}:${line}:rel:${ev.relativeDays}`;
				if (!seenKeys.has(key)) {
					seenKeys.add(key);
					const cumDay = timeline.dayAt(chIdx, ev.from);
					entries.push({
						id: `tl-${++eventCounter}`,
						year: 0,
						title: `相対時間 (+${ev.relativeDays}日)`,
						description: buildLineExcerpt(ev.text),
						category: "relative_day",
						expression: ev.text.slice(0, 32),
						relativeDays: ev.relativeDays,
						cumulativeDay: cumDay,
						status: "candidate",
						source: {
							chapterId: ch.id,
							chapterTitle: ch.title,
							line,
							excerpt: buildLineExcerpt(lineText),
							file: ch.fileName
						}
					});
				}
			}
			if (ev.moonPhaseMention) {
				const key = `${ch.id}:${line}:moon:${ev.moonPhaseMention.word}`;
				if (!seenKeys.has(key)) {
					seenKeys.add(key);
					entries.push({
						id: `tl-${++eventCounter}`,
						year: 0,
						title: `月相言及 (${ev.moonPhaseMention.word})`,
						description: buildLineExcerpt(ev.text),
						category: "moon_phase",
						expression: ev.moonPhaseMention.word,
						cumulativeDay: timeline.dayAt(chIdx, ev.from),
						status: "candidate",
						source: {
							chapterId: ch.id,
							chapterTitle: ch.title,
							line,
							excerpt: buildLineExcerpt(lineText, ev.moonPhaseMention.word),
							file: ch.fileName
						}
					});
				}
			}
		}
		for (let lineIdx = 0; lineIdx < ch.plainLines.length; lineIdx++) {
			const lineText = ch.plainLines[lineIdx];
			const lineNum = lineIdx + 1;
			for (const pat of ADDITIONAL_TIMELINE_PATTERNS) {
				pat.regex.lastIndex = 0;
				let m;
				while ((m = pat.regex.exec(lineText)) !== null) {
					const expr = m[0];
					const key = `${ch.id}:${lineNum}:${pat.category}:${expr}`;
					if (seenKeys.has(key)) continue;
					seenKeys.add(key);
					entries.push({
						id: `tl-${++eventCounter}`,
						year: 0,
						title: `${pat.category}: ${expr}`,
						description: buildLineExcerpt(lineText, expr),
						category: pat.category,
						expression: expr,
						status: "candidate",
						source: {
							chapterId: ch.id,
							chapterTitle: ch.title,
							line: lineNum,
							excerpt: buildLineExcerpt(lineText, expr),
							file: ch.fileName
						}
					});
				}
			}
		}
	}
	entries.sort((a, b) => {
		const chA = chapters.findIndex((c) => c.id === a.source.chapterId);
		const chB = chapters.findIndex((c) => c.id === b.source.chapterId);
		if (chA !== chB) return chA - chB;
		return a.source.line - b.source.line;
	});
	return entries;
}
//#endregion
//#region src/core/lore/LedgerCheckEngine.ts
/**
* LedgerCheckEngine
*
* Performs deterministic, ledger-aware consistency checks against an input
* manuscript using generated or human-curated YAML ledgers
* (characters.yaml, timeline.yaml, hooks.yaml).
*
* All findings are phrased as non-assertive candidates with source citations
* (chapter, line) and ledger entry references.
*/
function readYamlIfExists(filePath) {
	if (!fs.existsSync(filePath)) return;
	const raw = fs.readFileSync(filePath, "utf-8");
	const parsed = import_dist.parse(raw);
	if (parsed === null || parsed === void 0 || typeof parsed !== "object") throw new Error(`Invalid YAML object in ledger file: ${filePath}`);
	return parsed;
}
function loadLedgerFromDir(ledgerDir) {
	const resolved = path.resolve(process.cwd(), ledgerDir);
	if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) throw new Error(`Ledger directory not found: ${resolved}`);
	return {
		dir: resolved,
		characters: readYamlIfExists(path.join(resolved, "characters.yaml")),
		timeline: readYamlIfExists(path.join(resolved, "timeline.yaml")),
		hooks: readYamlIfExists(path.join(resolved, "hooks.yaml"))
	};
}
function computeLineStarts(text) {
	const starts = [0];
	for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
	return starts;
}
function buildTextExcerpt(text, from, to, contextRadius = 18) {
	const safeFrom = Math.max(0, Math.min(from, text.length));
	const safeTo = Math.max(safeFrom, Math.min(to, text.length));
	const start = Math.max(0, safeFrom - contextRadius);
	const end = Math.min(text.length, safeTo + contextRadius);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < text.length ? "…" : "";
	return `${prefix}${text.slice(start, end).replace(/\r?\n/g, "↵")}${suffix}`;
}
function resolveLocation(fullText, lineStarts, fullLine1Based, col1Based, matchLength) {
	const safeLine = Math.max(1, Math.min(fullLine1Based, lineStarts.length));
	const lineStartOffset = lineStarts[safeLine - 1] ?? 0;
	const nextLineOffset = safeLine < lineStarts.length ? lineStarts[safeLine] - 1 : fullText.length;
	const lineLen = Math.max(0, nextLineOffset - lineStartOffset);
	const safeCol = Math.max(1, Math.min(col1Based, lineLen + 1));
	const from = Math.min(fullText.length, lineStartOffset + safeCol - 1);
	const to = Math.min(fullText.length, from + Math.max(0, matchLength));
	return {
		line: safeLine,
		col: safeCol,
		from,
		to,
		excerpt: buildTextExcerpt(fullText, from, to)
	};
}
function checkUnregisteredCharacters(chapters, fullText, lineStarts, charactersLedger) {
	const findings = [];
	const registeredEntries = charactersLedger.characters ?? [];
	const registeredTerms = /* @__PURE__ */ new Set();
	const registeredRoles = /* @__PURE__ */ new Set();
	for (const c of registeredEntries) {
		if (c.name) registeredTerms.add(c.name);
		for (const a of c.aliases ?? []) registeredTerms.add(a);
		for (const app of c.appellations ?? []) registeredTerms.add(app);
		if (c.role) registeredRoles.add(c.role);
	}
	const candidates = discoverCharacterCandidates(chapters);
	for (const cand of candidates) {
		if (registeredTerms.has(cand.name)) continue;
		if (ROLE_NOUNS.includes(cand.name)) {
			if (registeredRoles.has(cand.name) || Array.from(registeredTerms).some((t) => t.includes(cand.name))) continue;
		}
		const searchTerms = Array.from(/* @__PURE__ */ new Set([cand.name, ...cand.aliases])).filter(Boolean);
		searchTerms.sort((a, b) => b.length - a.length);
		const pattern = new RegExp(searchTerms.map(escapeRegex).join("|"), "g");
		let mentionCount = 0;
		let firstCh;
		let firstLocalLine = 0;
		let firstCol = 1;
		let firstMatchLen = cand.name.length;
		for (const ch of chapters) for (let lineIdx = 0; lineIdx < ch.plainLines.length; lineIdx++) {
			const line = ch.plainLines[lineIdx];
			pattern.lastIndex = 0;
			let m;
			while ((m = pattern.exec(line)) !== null) {
				mentionCount++;
				if (!firstCh) {
					firstCh = ch;
					firstLocalLine = lineIdx;
					firstCol = m.index + 1;
					firstMatchLen = m[0].length;
				}
			}
		}
		if (mentionCount < 2 || !firstCh) continue;
		const fullLine = firstCh.startLine + firstLocalLine;
		const loc = resolveLocation(fullText, lineStarts, fullLine, firstCol, firstMatchLen);
		const severity = mentionCount >= 3 || cand.score >= 5 ? "warning" : "info";
		findings.push({
			category: "unregistered-character",
			module: "LedgerCheckEngine",
			severity,
			...loc,
			reason: `未登録の登場人物候補「${cand.name}」（作中${mentionCount}回出現・抽出スコア${cand.score.toFixed(1)}）が検出されましたが、台帳 characters.yaml（登録${registeredEntries.length}件）に見当たりません。出典: ${firstCh.title} L${fullLine}。`
		});
	}
	return findings;
}
function checkAppellationMismatches(chapters, fullText, lineStarts, charactersLedger) {
	const findings = [];
	const registeredEntries = charactersLedger.characters ?? [];
	for (const char of registeredEntries) {
		if (char.status === "rejected" || !char.name) continue;
		const knownSet = /* @__PURE__ */ new Set([
			char.name,
			...char.aliases ?? [],
			...char.appellations ?? []
		]);
		if (char.role) {
			knownSet.add(char.role);
			knownSet.add(`${char.role}${char.name}`);
			knownSet.add(`${char.name}${char.role}`);
		}
		const escapedName = escapeRegex(char.name);
		const plainPatterns = [
			new RegExp(`${escapedName}(?:${HONORIFIC_SUFFIXES.join("|")})`, "g"),
			new RegExp(`(?:${ROLE_NOUNS.map(escapeRegex).join("|")})${escapedName}`, "g"),
			new RegExp(`${escapedName}(?:${ROLE_NOUNS.map(escapeRegex).join("|")})`, "g")
		];
		const rubyRoleRe = new RegExp(`([一-龥々ヶ]{1,8})《${escapedName}》`, "g");
		const grouped = /* @__PURE__ */ new Map();
		const recordMatch = (appellation, ch, localLine, col, matchLen) => {
			const existing = grouped.get(appellation);
			if (existing) existing.count++;
			else grouped.set(appellation, {
				ch,
				localLine,
				col,
				matchLen,
				count: 1
			});
		};
		for (const ch of chapters) {
			for (let lineIdx = 0; lineIdx < ch.plainLines.length; lineIdx++) {
				const line = ch.plainLines[lineIdx];
				for (const re of plainPatterns) {
					re.lastIndex = 0;
					let m;
					while ((m = re.exec(line)) !== null) {
						const app = m[0];
						if (!knownSet.has(app)) recordMatch(app, ch, lineIdx, m.index + 1, app.length);
					}
				}
			}
			for (let lineIdx = 0; lineIdx < ch.rawLines.length; lineIdx++) {
				const rawLine = ch.rawLines[lineIdx];
				rubyRoleRe.lastIndex = 0;
				let m;
				while ((m = rubyRoleRe.exec(rawLine)) !== null) {
					const base = m[1];
					const combined = `${base}${char.name}`;
					if (!knownSet.has(base) && !knownSet.has(combined) && !knownSet.has(m[0])) recordMatch(m[0], ch, lineIdx, m.index + 1, m[0].length);
				}
			}
		}
		const aliasesSummary = char.aliases && char.aliases.length > 0 ? char.aliases.join(", ") : "なし";
		for (const [appellation, info] of grouped.entries()) {
			const fullLine = info.ch.startLine + info.localLine;
			const loc = resolveLocation(fullText, lineStarts, fullLine, info.col, info.matchLen);
			findings.push({
				category: "appellation-mismatch",
				module: "LedgerCheckEngine",
				severity: "info",
				...loc,
				reason: `登録済み人物「${char.name}」（台帳 ${char.id}, aliases: ${aliasesSummary}）に対し、台帳未登録の呼称候補「${appellation}」が使われている可能性があります（${info.ch.title} L${fullLine}・作中${info.count}回）。`
			});
		}
	}
	return findings;
}
function checkTimelineConflicts(chapters, fullText, lineStarts, timelineLedger, charactersLedger) {
	const findings = [];
	const textEvents = extractTimelineMarkers(chapters, (charactersLedger?.characters ?? []).map((c) => c.name).filter(Boolean));
	const ledgerEvents = (timelineLedger.events ?? []).filter((e) => e.status !== "rejected");
	const chapterById = /* @__PURE__ */ new Map();
	for (const ch of chapters) chapterById.set(ch.id, ch);
	const ledgerRelByChapAndExpr = /* @__PURE__ */ new Map();
	for (const ev of ledgerEvents) {
		if (ev.cumulativeDay === null || ev.cumulativeDay === void 0) continue;
		const key = `${ev.source.chapterId}::${ev.expression}`;
		const list = ledgerRelByChapAndExpr.get(key) ?? [];
		list.push(ev);
		ledgerRelByChapAndExpr.set(key, list);
	}
	const seenTextMismatch = /* @__PURE__ */ new Set();
	let prevTextDay;
	for (const textEv of textEvents) {
		if (textEv.cumulativeDay === null || textEv.cumulativeDay === void 0) continue;
		const ch = chapterById.get(textEv.source.chapterId);
		const fullLine = ch ? ch.startLine + textEv.source.line - 1 : textEv.source.line;
		const key = `${textEv.source.chapterId}::${textEv.expression}`;
		const matchingLedger = ledgerRelByChapAndExpr.get(key);
		if (matchingLedger && matchingLedger.length > 0) {
			const ledgerEv = matchingLedger.shift();
			if (ledgerEv.cumulativeDay !== null && ledgerEv.cumulativeDay !== void 0 && ledgerEv.cumulativeDay !== textEv.cumulativeDay) {
				const dedupKey = `ledger:${ledgerEv.id}:${fullLine}`;
				if (!seenTextMismatch.has(dedupKey)) {
					seenTextMismatch.add(dedupKey);
					const loc = resolveLocation(fullText, lineStarts, fullLine, 1, textEv.expression.length);
					findings.push({
						category: "timeline-conflict",
						module: "LedgerCheckEngine",
						severity: "warning",
						...loc,
						reason: `本文の時系列マーカー「${textEv.expression}」（算出累積日数: ${textEv.cumulativeDay}日目）が、台帳 timeline.yaml のエントリ ${ledgerEv.id}（記載累積日数: ${ledgerEv.cumulativeDay}日目）と食い違っている可能性があります（出典: ${textEv.source.chapterTitle} L${fullLine}）。`
					});
				}
			}
		}
		if (prevTextDay && textEv.cumulativeDay < prevTextDay.day) {
			const dedupKey = `order:${fullLine}:${textEv.expression}`;
			if (!seenTextMismatch.has(dedupKey)) {
				seenTextMismatch.add(dedupKey);
				const loc = resolveLocation(fullText, lineStarts, fullLine, 1, textEv.expression.length);
				findings.push({
					category: "timeline-conflict",
					module: "LedgerCheckEngine",
					severity: "warning",
					...loc,
					reason: `本文の累積日数が前出箇所（${prevTextDay.ev.source.chapterTitle}: ${prevTextDay.day}日目）より逆転している可能性があります（${textEv.source.chapterTitle} L${fullLine}「${textEv.expression}」: ${textEv.cumulativeDay}日目）。`
				});
			}
		}
		prevTextDay = {
			day: textEv.cumulativeDay,
			ev: textEv
		};
	}
	let prevLedgerDay;
	let prevLedgerYear;
	for (const ev of ledgerEvents) {
		const ch = chapterById.get(ev.source.chapterId);
		const fullLine = ch ? ch.startLine + ev.source.line - 1 : ev.source.line;
		if (ev.cumulativeDay !== null && ev.cumulativeDay !== void 0) {
			if (prevLedgerDay && ev.cumulativeDay < prevLedgerDay.day) {
				const loc = resolveLocation(fullText, lineStarts, fullLine, 1, ev.expression.length);
				findings.push({
					category: "timeline-conflict",
					module: "LedgerCheckEngine",
					severity: "warning",
					...loc,
					reason: `台帳 timeline.yaml の累積日数が ${prevLedgerDay.ev.id}（${prevLedgerDay.day}日目）から ${ev.id}（${ev.cumulativeDay}日目）へ逆転している可能性があります（台帳出典: ${ev.source.chapterTitle} L${ev.source.line}）。`
				});
			}
			prevLedgerDay = {
				day: ev.cumulativeDay,
				ev
			};
		}
		if (ev.year > 0) {
			if (prevLedgerYear && ev.year < prevLedgerYear.year) {
				const loc = resolveLocation(fullText, lineStarts, fullLine, 1, ev.expression.length);
				findings.push({
					category: "timeline-conflict",
					module: "LedgerCheckEngine",
					severity: "warning",
					...loc,
					reason: `台帳 timeline.yaml の年次（year）が ${prevLedgerYear.ev.id}（${prevLedgerYear.year}年）から ${ev.id}（${ev.year}年）へ逆行している可能性があります（台帳出典: ${ev.source.chapterTitle} L${ev.source.line}）。`
				});
			}
			prevLedgerYear = {
				year: ev.year,
				ev
			};
		}
	}
	return findings;
}
function checkUnresolvedHooks(chapters, fullText, lineStarts, hooksLedger, options) {
	const findings = [];
	const hooks = hooksLedger.hooks ?? [];
	if (hooks.length === 0) return findings;
	const auditReport = new ForeshadowingDistanceAuditor().auditText(fullText);
	const resolvedTagIds = new Set(auditReport.metrics.filter((m) => m.status === "RESOLVED").map((m) => m.id));
	const chapterById = /* @__PURE__ */ new Map();
	for (const ch of chapters) chapterById.set(ch.id, ch);
	for (const hook of hooks) {
		if (hook.resolved || hook.status === "rejected") continue;
		if (hook.detectionMethod === "explicit_tag" && resolvedTagIds.has(hook.keyword)) continue;
		if (hook.keyword) {
			const kwEsc = escapeRegex(hook.keyword);
			if (new RegExp(`@(?:resolve|payoff)\\(\\s*${kwEsc}\\s*\\)`).test(fullText)) continue;
		}
		const ch = chapterById.get(hook.source.chapterId);
		const targetLine = ch ? ch.startLine + hook.source.line - 1 : hook.source.line;
		let col = 1;
		let matchLen = hook.keyword?.length ?? 0;
		if (hook.keyword && ch) {
			const plainLine = ch.plainLines[hook.source.line - 1];
			if (plainLine) {
				const idx = plainLine.indexOf(hook.keyword);
				if (idx >= 0) col = idx + 1;
			}
		} else if (hook.keyword) {
			if (fullText.indexOf(hook.keyword) >= 0) matchLen = hook.keyword.length;
		}
		const loc = resolveLocation(fullText, lineStarts, targetLine, col, matchLen);
		const charDistance = Math.max(0, fullText.length - loc.from);
		const isConfirmedOrHigh = hook.status === "confirmed" || hook.confidence === "high";
		const isLowCandidate = hook.status === "candidate" && hook.confidence === "low";
		const severity = isConfirmedOrHigh ? "warning" : "info";
		const summaryOnly = isLowCandidate && !options?.verbose;
		findings.push({
			category: "hook-unresolved",
			module: "LedgerCheckEngine",
			severity,
			...loc,
			reason: `台帳 hooks.yaml のフック「${hook.id}」（${hook.description} / キーワード: 「${hook.keyword}」, resolved: false, status: ${hook.status}）は対象テキスト全体（末尾まで残り約${charDistance}文字）を通して未回収のままの可能性があります。台帳出典: ${hook.source.chapterTitle} L${hook.source.line}。`,
			...summaryOnly ? { summaryOnly: true } : {}
		});
	}
	return findings;
}
function runLedgerChecks(text, ledger, fileName = "input.txt", options) {
	const chapters = segmentInputsIntoChapters([{
		fileName,
		text
	}]);
	const lineStarts = computeLineStarts(text);
	const findings = [];
	if (ledger.characters) {
		findings.push(...checkUnregisteredCharacters(chapters, text, lineStarts, ledger.characters));
		findings.push(...checkAppellationMismatches(chapters, text, lineStarts, ledger.characters));
	}
	if (ledger.timeline) findings.push(...checkTimelineConflicts(chapters, text, lineStarts, ledger.timeline, ledger.characters));
	if (ledger.hooks) findings.push(...checkUnresolvedHooks(chapters, text, lineStarts, ledger.hooks, options));
	return findings;
}
//#endregion
//#region scripts/run-checks.ts
var VALID_CHECK_PROFILES = [
	"core",
	"style",
	"all"
];
var CORE_CHECK_CATEGORIES = /* @__PURE__ */ new Set([
	"qwerty-typo",
	"bracket-pair",
	"char-repetition",
	"exclamation-spacing",
	"ellipsis-dash",
	"prh-rule",
	"consecutive-punctuation",
	"unregistered-character",
	"appellation-mismatch",
	"timeline-conflict",
	"hook-unresolved"
]);
function isCoreFinding(finding) {
	if (finding.category === "char-repetition") return finding.severity === "error";
	return CORE_CHECK_CATEGORIES.has(finding.category);
}
function filterFindingsByProfile(findings, profile) {
	if (profile === "all") return findings;
	if (profile === "core") return findings.filter(isCoreFinding);
	return findings.filter((f) => !isCoreFinding(f));
}
function offsetToLineCol(text, offset) {
	const safeOffset = Math.max(0, Math.min(offset, text.length));
	let line = 1;
	let lastNewline = -1;
	for (let i = 0; i < safeOffset; i++) if (text.charCodeAt(i) === 10) {
		line++;
		lastNewline = i;
	}
	return {
		line,
		col: safeOffset - lastNewline
	};
}
function buildExcerpt(text, from, to, contextRadius = 18) {
	const safeFrom = Math.max(0, Math.min(from, text.length));
	const safeTo = Math.max(safeFrom, Math.min(to, text.length));
	const start = Math.max(0, safeFrom - contextRadius);
	const end = Math.min(text.length, safeTo + contextRadius);
	const prefix = start > 0 ? "…" : "";
	const suffix = end < text.length ? "…" : "";
	return `${prefix}${text.slice(start, end).replace(/\r?\n/g, "↵")}${suffix}`;
}
function findParagraphOffset(text, paragraphIndex) {
	const lines = text.split(/\r?\n/);
	let offset = 0;
	for (let i = 0; i < lines.length; i++) {
		const lineLen = lines[i].length;
		if (i === paragraphIndex) return {
			from: offset,
			to: offset + lineLen
		};
		offset += lineLen + 1;
	}
	return {
		from: 0,
		to: 0
	};
}
/**
* テキスト入力に対して決定論的に動作するチェックモジュールを実行し、
* 指定プロファイル（既定: core）でフィルタした正規化済み指摘リストと集計結果を返す。
*/
function runChecks(text, profile = "core", options) {
	const rawFindings = [];
	const lineCount = text.length === 0 ? 0 : text.split(/\r?\n/).length;
	const narrativeResult = new NarrativeLinterEngine().analyzeDocument(text);
	for (const item of narrativeResult.syntacticItems) rawFindings.push({
		category: item.ruleType,
		module: "NarrativeLinterEngine",
		severity: item.severity,
		line: item.line,
		col: item.col,
		from: item.from,
		to: item.to,
		excerpt: item.snippet || buildExcerpt(text, item.from, item.to),
		reason: item.message
	});
	for (const zp of narrativeResult.zeroPronounItems) rawFindings.push({
		category: "zero-pronoun",
		module: "NarrativeLinterEngine",
		severity: "info",
		line: zp.line,
		col: zp.col,
		from: zp.from,
		to: zp.to,
		excerpt: zp.snippet || buildExcerpt(text, zp.from, zp.to),
		reason: zp.message
	});
	const styleDetector = new StyleDiscomfortDetector();
	for (const diag of styleDetector.detect(text)) {
		const { line, col } = offsetToLineCol(text, diag.from);
		rawFindings.push({
			category: diag.category,
			module: "StyleDiscomfortDetector",
			severity: diag.severity,
			line,
			col,
			from: diag.from,
			to: diag.to,
			excerpt: buildExcerpt(text, diag.from, diag.to),
			reason: diag.message
		});
	}
	const punctuationResult = new PunctuationRhythmAnalyzer().analyze(text);
	for (const issue of punctuationResult.issues) {
		const { line, col } = offsetToLineCol(text, issue.from);
		rawFindings.push({
			category: issue.type,
			module: "PunctuationRhythmAnalyzer",
			severity: issue.severity,
			line,
			col,
			from: issue.from,
			to: issue.to,
			excerpt: buildExcerpt(text, issue.from, issue.to),
			reason: issue.message
		});
	}
	const exclamationFormatter = new ExclamationSpacingFormatter();
	for (const diag of exclamationFormatter.lint(text)) {
		const { line, col } = offsetToLineCol(text, diag.from);
		rawFindings.push({
			category: "exclamation-spacing",
			module: "ExclamationSpacingFormatter",
			severity: diag.severity,
			line,
			col,
			from: diag.from,
			to: diag.to,
			excerpt: buildExcerpt(text, diag.from, diag.to),
			reason: diag.message
		});
	}
	const endingResult = new SentenceEndingCadenceCalculator().analyze(text);
	for (const run of endingResult.runs) {
		const first = run.sentences[0];
		const last = run.sentences[run.sentences.length - 1];
		const from = first?.startOffset ?? 0;
		const to = last?.endOffset ?? from;
		const { line, col } = offsetToLineCol(text, from);
		rawFindings.push({
			category: "sentence-ending-monotony",
			module: "SentenceEndingCadenceCalculator",
			severity: run.length >= 5 ? "warning" : "info",
			line,
			col,
			from,
			to,
			excerpt: buildExcerpt(text, from, Math.min(to, from + 40)),
			reason: `文末（「〜た」「〜だ」）が${run.length}文連続しています。`
		});
	}
	const taigenResult = TaigenRhythmEngine.analyze(text);
	for (const match of taigenResult.taigenDomeMatches) {
		const { line, col } = offsetToLineCol(text, match.from);
		rawFindings.push({
			category: match.type,
			module: "TaigenRhythmEngine",
			severity: "info",
			line,
			col,
			from: match.from,
			to: match.to,
			excerpt: buildExcerpt(text, match.from, Math.min(match.to, match.from + 40)),
			reason: match.message
		});
	}
	for (const match of taigenResult.duplicateSubjectMatches) {
		const { line, col } = offsetToLineCol(text, match.from);
		rawFindings.push({
			category: match.type,
			module: "TaigenRhythmEngine",
			severity: "warning",
			line,
			col,
			from: match.from,
			to: match.to,
			excerpt: buildExcerpt(text, match.from, match.to),
			reason: match.message
		});
	}
	const paragraphResult = new ParagraphCadenceAnalyzer().analyze(text);
	for (const adv of paragraphResult.advice) {
		if (adv.level === "info" && adv.paragraphIndex === void 0) continue;
		const pos = adv.paragraphIndex !== void 0 ? findParagraphOffset(text, adv.paragraphIndex) : {
			from: 0,
			to: 0
		};
		const { line, col } = offsetToLineCol(text, pos.from);
		rawFindings.push({
			category: "paragraph-cadence",
			module: "ParagraphCadenceAnalyzer",
			severity: adv.level,
			line,
			col,
			from: pos.from,
			to: pos.to,
			excerpt: buildExcerpt(text, pos.from, Math.min(pos.to, pos.from + 30)),
			reason: adv.message
		});
	}
	const particleAuditor = new SyntacticParticleAuditor();
	for (const chain of particleAuditor.auditParticleChains(text)) {
		const { line, col } = offsetToLineCol(text, chain.from);
		rawFindings.push({
			category: "particle-no-chain",
			module: "SyntacticParticleAuditor",
			severity: "warning",
			line,
			col,
			from: chain.from,
			to: chain.to,
			excerpt: buildExcerpt(text, chain.from, chain.to),
			reason: chain.reason
		});
	}
	const povResult = new PovConsistencyAnalyzer().analyze(text);
	for (const diag of povResult.diagnostics) {
		const { line, col } = offsetToLineCol(text, diag.from);
		rawFindings.push({
			category: "pov-drift",
			module: "PovConsistencyAnalyzer",
			severity: diag.severity,
			line,
			col,
			from: diag.from,
			to: diag.to,
			excerpt: diag.snippet || buildExcerpt(text, diag.from, diag.to),
			reason: diag.message
		});
	}
	const foreshadowingResult = new ForeshadowingDistanceAuditor().auditText(text);
	for (const diag of foreshadowingResult.diagnostics) {
		const offset = diag.resolvedOffset ?? diag.plantedOffset;
		const { line, col } = offsetToLineCol(text, offset);
		rawFindings.push({
			category: `foreshadowing-${diag.type.toLowerCase()}`,
			module: "ForeshadowingDistanceAuditor",
			severity: diag.severity,
			line,
			col,
			from: offset,
			to: offset,
			excerpt: buildExcerpt(text, offset, offset + 10),
			reason: diag.message
		});
	}
	const ledger = options?.ledger ?? (options?.ledgerDir ? loadLedgerFromDir(options.ledgerDir) : void 0);
	if (ledger) {
		const fileName = options?.filePath ? path.basename(options.filePath) : "input.txt";
		rawFindings.push(...runLedgerChecks(text, ledger, fileName, { verbose: options?.verbose }));
	}
	const findings = filterFindingsByProfile(rawFindings, profile);
	const summaryMap = /* @__PURE__ */ new Map();
	for (const f of findings) {
		const key = `${f.category}::${f.module}`;
		const existing = summaryMap.get(key);
		if (existing) existing.count++;
		else summaryMap.set(key, {
			category: f.category,
			module: f.module,
			count: 1
		});
	}
	const summaryByCategory = Array.from(summaryMap.values()).sort((a, b) => b.count - a.count);
	return {
		profile,
		charCount: text.length,
		lineCount,
		totalFindings: findings.length,
		findings,
		summaryByCategory
	};
}
function escapeMarkdownCell(value) {
	return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}
/**
* チェック結果を Markdown レポート（メタデータ・集計表・種別ごとの指摘詳細）に整形する。
*/
function formatMarkdownReport(result, meta = {}) {
	const lines = [];
	const title = meta.title ?? (meta.filePath ? path.basename(meta.filePath) : "無題テキスト");
	lines.push(`# チェックレポート: ${title}`);
	lines.push("");
	lines.push(`> 使用プロファイル: \`${result.profile}\``);
	lines.push("");
	lines.push("## 入力情報");
	lines.push("");
	lines.push("| 項目 | 内容 |");
	lines.push("| --- | --- |");
	lines.push(`| タイトル | ${escapeMarkdownCell(title)} |`);
	lines.push(`| プロファイル | \`${result.profile}\` |`);
	if (meta.source) lines.push(`| 出典 | ${escapeMarkdownCell(meta.source)} |`);
	if (meta.filePath) lines.push(`| ファイル | \`${escapeMarkdownCell(meta.filePath)}\` |`);
	if (meta.ledgerDir) lines.push(`| 台帳 | \`${escapeMarkdownCell(meta.ledgerDir)}\` |`);
	lines.push(`| 文字数 | ${result.charCount} |`);
	lines.push(`| 行数 | ${result.lineCount} |`);
	lines.push(`| 総指摘数 | ${result.totalFindings} |`);
	lines.push("");
	lines.push("## 指摘集計（チェック種別ごと）");
	lines.push("");
	if (result.summaryByCategory.length === 0) lines.push("指摘はありませんでした。");
	else {
		lines.push("| チェック種別 | 検出モジュール | 件数 | 割合 |");
		lines.push("| --- | --- | ---: | ---: |");
		for (const s of result.summaryByCategory) {
			const pct = result.totalFindings > 0 ? (s.count / result.totalFindings * 100).toFixed(1) : "0.0";
			lines.push(`| \`${s.category}\` | ${s.module} | ${s.count} | ${pct}% |`);
		}
	}
	lines.push("");
	lines.push("## 指摘詳細（チェック種別ごと）");
	lines.push("");
	if (result.findings.length === 0) lines.push("指摘はありませんでした。");
	else {
		const grouped = /* @__PURE__ */ new Map();
		for (const f of result.findings) {
			const list = grouped.get(f.category) ?? [];
			list.push(f);
			grouped.set(f.category, list);
		}
		for (const s of result.summaryByCategory) {
			const allCategoryItems = grouped.get(s.category) ?? [];
			const items = allCategoryItems.filter((item) => !item.summaryOnly);
			const summaryOnlyCount = allCategoryItems.length - items.length;
			if (summaryOnlyCount > 0 && items.length === 0) {
				lines.push(`### \`${s.category}\` (集計のみ ${summaryOnlyCount}件 / ${s.module})`);
				lines.push("");
				lines.push(`低信頼度候補（\`status: candidate\`, \`confidence: low\`）の ${summaryOnlyCount} 件は個別行を省略し集計サマリのみに含めています（\`--verbose\` で表示）。`);
				lines.push("");
				continue;
			}
			if (summaryOnlyCount > 0) lines.push(`### \`${s.category}\` (${items.length}件表示 / 集計のみ ${summaryOnlyCount}件 / ${s.module})`);
			else lines.push(`### \`${s.category}\` (${items.length}件 / ${s.module})`);
			lines.push("");
			lines.push("| 位置 | 重要度 | 抜粋 | 理由 |");
			lines.push("| --- | --- | --- | --- |");
			for (const item of items) {
				const pos = `L${item.line}:${item.col}`;
				lines.push(`| ${pos} | ${item.severity} | \`${escapeMarkdownCell(item.excerpt)}\` | ${escapeMarkdownCell(item.reason)} |`);
			}
			if (summaryOnlyCount > 0) {
				lines.push("");
				lines.push(`※ 他に低信頼度候補（\`status: candidate\`, \`confidence: low\`）${summaryOnlyCount} 件が集計サマリのみに含まれています（\`--verbose\` で表示）。`);
			}
			lines.push("");
		}
	}
	return lines.join("\n");
}
function printUsage() {
	console.log(`Plotailor Headless Check Runner

Usage:
  node scripts/run-checks-cli.mjs <input-file> [options]

Options:
  --profile <name>      Check profile: core (default), style, or all
  --ledger <dir>        Directory with characters.yaml / timeline.yaml / hooks.yaml
  --verbose             Show individual rows for low-confidence candidate hooks
  -o, --output <path>   Write Markdown report to file (defaults to stdout)
  --title <title>       Title metadata for report header
  --source <source>     Source/attribution metadata for report header
  -h, --help            Display this help message
`);
}
function isValidProfile(value) {
	return VALID_CHECK_PROFILES.includes(value);
}
function runCLI(args) {
	if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
		printUsage();
		return 0;
	}
	let inputPath;
	let outputPath;
	let title;
	let source;
	let ledgerDir;
	let profileRaw = "core";
	let verbose = false;
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (arg === "-o" || arg === "--output") outputPath = args[++i];
		else if (arg === "--title") title = args[++i];
		else if (arg === "--source") source = args[++i];
		else if (arg === "--verbose") verbose = true;
		else if (arg === "--ledger") ledgerDir = args[++i];
		else if (arg.startsWith("--ledger=")) ledgerDir = arg.slice(9);
		else if (arg === "--profile") profileRaw = args[++i] ?? "";
		else if (arg.startsWith("--profile=")) profileRaw = arg.slice(10);
		else if (!arg.startsWith("-") && !inputPath) inputPath = arg;
	}
	if (!isValidProfile(profileRaw)) {
		console.error(`Error: invalid profile "${profileRaw}". Expected one of: ${VALID_CHECK_PROFILES.join(", ")}.`);
		return 1;
	}
	if (!inputPath) {
		console.error("Error: input file path is required.");
		return 1;
	}
	const resolvedInput = path.resolve(process.cwd(), inputPath);
	if (!fs.existsSync(resolvedInput)) {
		console.error(`Error: file not found: ${resolvedInput}`);
		return 1;
	}
	let ledger;
	if (ledgerDir !== void 0) {
		if (!ledgerDir.trim()) {
			console.error("Error: --ledger requires a directory path.");
			return 1;
		}
		try {
			ledger = loadLedgerFromDir(ledgerDir);
		} catch (err) {
			console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
			return 1;
		}
	}
	const result = runChecks(fs.readFileSync(resolvedInput, "utf-8"), profileRaw, {
		ledger,
		ledgerDir,
		filePath: inputPath,
		verbose
	});
	const report = formatMarkdownReport(result, {
		title,
		source,
		filePath: inputPath,
		ledgerDir
	});
	if (outputPath) {
		const resolvedOutput = path.resolve(process.cwd(), outputPath);
		fs.mkdirSync(path.dirname(resolvedOutput), { recursive: true });
		fs.writeFileSync(resolvedOutput, report, "utf-8");
		console.log(`Report written to ${resolvedOutput} (total findings: ${result.totalFindings})`);
	} else console.log(report);
	return 0;
}
//#endregion
//#region scripts/cli-entries/run-checks-entry.ts
process.exitCode = runCLI(process.argv.slice(2));
//#endregion
export {};
