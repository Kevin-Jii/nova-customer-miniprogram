/**
 * alova 3.5.5 官方 UMD 产物（vendor 本地引入）。
 * 原因：开发者工具「构建 npm」不会打包 alova 本体（其 package.json 无 miniprogram 字段，
 * 只打包了它的依赖 rate-limiter-flexible），运行时 require("alova") 报 module is not defined。
 * 升级 alova 时用新版 dist/alova.umd.js 替换本文件即可。
 */
/**
  * alova 3.5.5 (https://alova.js.org)
  * Document https://alova.js.org
  * Copyright 2026 Scott Hu. All Rights Reserved
  * Licensed under MIT (https://github.com/alovajs/alova/blob/main/LICENSE)
*/

(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.alova = {}));
})(this, function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	//#region \0rolldown/runtime.js
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
	//#endregion
	//#region src/globalConfig.ts
	var import_alova_shared_common = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
		/**
		* @alova/shared 1.3.4 (https://alova.js.org)
		* Document https://alova.js.org
		* Copyright 2026 Scott Hu. All Rights Reserved
		* Licensed under MIT (https://github.com/alovajs/alova/blob/main/LICENSE)
		*/
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const undefStr = "undefined";
		const PromiseCls = Promise;
		const promiseResolve = (value) => PromiseCls.resolve(value);
		const promiseReject = (value) => PromiseCls.reject(value);
		const ObjectCls = Object;
		const RegExpCls = RegExp;
		const undefinedValue = void 0;
		const nullValue = null;
		const trueValue = true;
		const falseValue = false;
		const promiseThen = (promise, onFulfilled, onrejected) => promise.then(onFulfilled, onrejected);
		const promiseCatch = (promise, onrejected) => promise.catch(onrejected);
		const promiseFinally = (promise, onfinally) => promise.finally(onfinally);
		const promiseAll = (values) => PromiseCls.all(values);
		const JSONStringify = (value, replacer, space) => JSON.stringify(value, replacer, space);
		const JSONParse = (value) => JSON.parse(value);
		const setTimeoutFn = (fn, delay = 0) => setTimeout(fn, delay);
		const clearTimeoutTimer = (timer) => clearTimeout(timer);
		const objectKeys = (obj) => ObjectCls.keys(obj);
		const objectValues = (obj) => ObjectCls.values(obj);
		const forEach = (ary, fn) => ary.forEach(fn);
		const pushItem = (ary, ...item) => ary.push(...item);
		const mapItem = (ary, callbackfn) => ary.map(callbackfn);
		const filterItem = (ary, predicate) => ary.filter(predicate);
		const shift = (ary) => ary.shift();
		const slice = (ary, start, end) => ary.slice(start, end);
		const splice = (ary, start, deleteCount = 0, ...items) => ary.splice(start, deleteCount, ...items);
		const len = (data) => data.length;
		const isArray = (arg) => Array.isArray(arg);
		const deleteAttr = (arg, attr) => delete arg[attr];
		const typeOf = (arg) => typeof arg;
		const regexpTest = (reg, str) => reg.test(`${str}`);
		const includes = (ary, target) => ary.includes(target);
		const valueObject = (value, writable = false) => ({
			value,
			writable
		});
		const defineProperty = (o, key, value, isDescriptor = false) => ObjectCls.defineProperty(o, key, isDescriptor ? value : valueObject(value, false));
		const isSSR = typeof window === undefStr && (typeof process !== undefStr ? !process.browser : typeof Deno !== undefStr);
		/** cache mode */
		const MEMORY = "memory";
		const STORAGE_RESTORE = "restore";
		/**
		* Empty function for compatibility processing
		*/
		const noop = () => {};
		/**
		* A function that returns the parameter itself, used for compatibility processing
		* Since some systems use self as a reserved word, $self is used to distinguish it.
		* @param arg any parameter
		* @returns return parameter itself
		*/
		const $self = (arg) => arg;
		/**
		* Determine whether the parameter is a function any parameter
		* @returns Whether the parameter is a function
		*/
		const isFn = (arg) => typeOf(arg) === "function";
		/**
		* Determine whether the parameter is a number any parameter
		* @returns Whether the parameter is a number
		*/
		const isNumber = (arg) => typeOf(arg) === "number" && !Number.isNaN(arg);
		/**
		* Determine whether the parameter is a string any parameter
		* @returns Whether the parameter is a string
		*/
		const isString = (arg) => typeOf(arg) === "string";
		/**
		* Determine whether the parameter is an object any parameter
		* @returns Whether the parameter is an object
		*/
		const isObject = (arg) => arg !== null && typeOf(arg) === "object";
		/**
		* Global toString any parameter stringified parameters
		*/
		const globalToString = (arg) => ObjectCls.prototype.toString.call(arg);
		/**
		* Determine whether it is a normal object any parameter
		* @returns Judgment result
		*/
		const isPlainObject = (arg) => globalToString(arg) === "[object Object]";
		/**
		* Determine whether it is an instance of a certain class any parameter
		* @returns Judgment result
		*/
		const instanceOf = (arg, cls) => arg instanceof cls;
		/**
		* Unified timestamp acquisition function
		* @returns Timestamp
		*/
		const getTime = (date) => date ? date.getTime() : Date.now();
		/**
		* Get the alova instance through the method instance alova example
		*/
		const getContext = (methodInstance) => methodInstance.context;
		/**
		* Get method instance configuration data
		* @returns Configuration object
		*/
		const getConfig = (methodInstance) => methodInstance.config;
		/**
		* Get alova configuration data alova configuration object
		*/
		const getContextOptions = (alovaInstance) => alovaInstance.options;
		/**
		* Get alova configuration data through method instance alova configuration object
		*/
		const getOptions = (methodInstance) => getContextOptions(getContext(methodInstance));
		/**
		* Get the key value of the request method
		* @returns The key value of this request method
		*/
		const key = (methodInstance) => {
			const { params, headers } = getConfig(methodInstance);
			return JSONStringify([
				methodInstance.type,
				methodInstance.url,
				params,
				methodInstance.data,
				headers
			]);
		};
		/**
		* Create uuid simple version uuid
		*/
		const uuid = () => {
			const timestamp = (/* @__PURE__ */ new Date()).getTime();
			return Math.floor(Math.random() * timestamp).toString(36);
		};
		/**
		* Get the key value of the method instance method instance
		* @returns The key value of this method instance
		*/
		const getMethodInternalKey = (methodInstance) => methodInstance.key;
		/**
		* Get the request method object
		* @param methodHandler Request method handle
		* @param args Method call parameters request method object
		*/
		const getHandlerMethod = (methodHandler, assert, args = []) => {
			const methodInstance = isFn(methodHandler) ? methodHandler(...args) : methodHandler;
			assert(!!methodInstance.key, "hook handler must be a method instance or a function that returns method instance");
			return methodInstance;
		};
		/**
		* Is it special data
		* @param data Submit data
		* @returns Judgment result
		*/
		const isSpecialRequestBody = (data) => {
			const dataTypeString = globalToString(data);
			return /^\[object (Blob|FormData|ReadableStream|URLSearchParams)\]$/i.test(dataTypeString) || instanceOf(data, ArrayBuffer);
		};
		const objAssign = (target, ...sources) => ObjectCls.assign(target, ...sources);
		/**
		* Excludes specified attributes from a data collection and returns a new data collection data collection
		* @param keys Excluded keys new data collection
		*/
		const omit = (obj, ...keys) => {
			const result = {};
			for (const key in obj) if (!keys.includes(key)) result[key] = obj[key];
			return result;
		};
		/**
		* the same as `Promise.withResolvers`
		* @returns promise with resolvers.
		*/
		function usePromise() {
			let retResolve;
			let retReject;
			return {
				promise: new Promise((resolve, reject) => {
					retResolve = resolve;
					retReject = reject;
				}),
				resolve: retResolve,
				reject: retReject
			};
		}
		/**
		* Get cached configuration parameters, fixedly returning an object in the format { e: function, c: any, f: any, m: number, s: boolean, t: string } e is the abbreviation of expire, which returns the cache expiration time point (timestamp) in milliseconds.
		* c is controlled, indicating whether it is a controlled cache
		* f is the original value of cacheFor, which is used to call to obtain cached data when c is true.
		* m is the abbreviation of mode, storage mode
		* s is the abbreviation of storage, whether to store it locally
		* t is the abbreviation of tag, which stores tags persistently.
		* @param methodInstance method instance
		* @returns Unified cache parameter object
		*/
		const getLocalCacheConfigParam = (methodInstance) => {
			const { cacheFor } = getConfig(methodInstance);
			const getCacheExpireTs = (cacheExpire) => isNumber(cacheExpire) ? getTime() + cacheExpire : getTime(cacheExpire || void 0);
			let cacheMode = MEMORY;
			let expire = () => 0;
			let store = false;
			let tag = void 0;
			const controlled = isFn(cacheFor);
			if (!controlled) {
				let expireColumn = cacheFor;
				if (isPlainObject(cacheFor)) {
					const { mode = MEMORY, expire, tag: configTag } = cacheFor || {};
					cacheMode = mode;
					store = mode === STORAGE_RESTORE;
					tag = configTag ? configTag.toString() : void 0;
					expireColumn = expire;
				}
				expire = (mode) => getCacheExpireTs(isFn(expireColumn) ? expireColumn({
					method: methodInstance,
					mode
				}) : expireColumn);
			}
			return {
				f: cacheFor,
				c: controlled,
				e: expire,
				m: cacheMode,
				s: store,
				t: tag
			};
		};
		/**
		* Create class instance
		* @param Cls Constructor
		* @param args Constructor parameters class instance
		*/
		const newInstance = (Cls, ...args) => new Cls(...args);
		/**
		* Unified configuration
		* @param data
		* @returns unified configuration
		*/
		const sloughConfig = (config, args = []) => isFn(config) ? config(...args) : config;
		const sloughFunction = (arg, defaultFn) => isFn(arg) ? arg : ![false, null].includes(arg) ? defaultFn : noop;
		/**
		* Create an executor that calls multiple times synchronously and only executes it once asynchronously
		*/
		const createSyncOnceRunner = (delay = 0) => {
			let timer = void 0;
			return (fn) => {
				if (timer) clearTimeout(timer);
				timer = setTimeoutFn(fn, delay);
			};
		};
		/**
		* Create an asynchronous function queue, the asynchronous function will be executed serially queue add function
		*/
		const createAsyncQueue = (catchError = false) => {
			const queue = [];
			let completedHandler = void 0;
			let executing = false;
			const executeQueue = async () => {
				executing = true;
				while (len(queue) > 0) {
					const asyncFunc = shift(queue);
					if (asyncFunc) await asyncFunc();
				}
				completedHandler && completedHandler();
				executing = false;
			};
			const addQueue = (asyncFunc) => newInstance(PromiseCls, (resolve, reject) => {
				const wrappedFunc = () => promiseThen(asyncFunc(), resolve, (err) => {
					catchError ? resolve(void 0) : reject(err);
				});
				pushItem(queue, wrappedFunc);
				if (!executing) executeQueue();
			});
			const onComplete = (fn) => {
				completedHandler = fn;
			};
			return {
				addQueue,
				onComplete
			};
		};
		/**
		* Traverse the target object deeply target audience
		* @param callback Traversal callback
		* @param preorder Whether to traverse in preorder, the default is true
		* @param key The currently traversed key
		* @param parent The parent node currently traversed
		*/
		const walkObject = (target, callback, preorder = true, key, parent) => {
			const callCallback = () => {
				if (parent && key) {
					target = callback(target, key, parent);
					if (target !== parent[key]) parent[key] = target;
				}
			};
			preorder && callCallback();
			if (isObject(target)) {
				for (const i in target) if (!instanceOf(target, String)) walkObject(target[i], callback, preorder, i, target);
			}
			!preorder && callCallback();
			return target;
		};
		const cacheKeyPrefix = "$a.";
		/**
		* build common cache key.
		*/
		const buildNamespacedCacheKey = (namespace, key) => cacheKeyPrefix + namespace + key;
		/**
		* Determine whether it is a cache key built by alova
		* @param key Cache key
		*/
		const isAlovaCacheKey = (key) => key.startsWith(cacheKeyPrefix);
		/**
		* Calculate retry delay time based on avoidance strategy and number of retries avoid parameters
		* @param retryTimes Number of retries
		* @returns Retry delay time
		*/
		const delayWithBackoff = (backoff, retryTimes) => {
			let { startQuiver, endQuiver } = backoff;
			const { delay, multiplier = 1 } = backoff;
			let retryDelayFinally = (delay || 0) * multiplier ** (retryTimes - 1);
			if (startQuiver || endQuiver) {
				startQuiver = startQuiver || 0;
				endQuiver = endQuiver || 1;
				retryDelayFinally += retryDelayFinally * startQuiver + Math.random() * retryDelayFinally * (endQuiver - startQuiver);
				retryDelayFinally = Math.floor(retryDelayFinally);
			}
			return retryDelayFinally;
		};
		/**
		* Build the complete url baseURL path url parameters complete url
		*/
		const buildCompletedURL = (baseURL, url, params) => {
			const startsWithPrefix = /^https?:\/\//i.test(url);
			if (!startsWithPrefix) {
				baseURL = baseURL.endsWith("/") ? baseURL.slice(0, -1) : baseURL;
				if (url !== "") url = url.startsWith("/") ? url : `/${url}`;
			}
			const completeURL = startsWithPrefix ? url : baseURL + url;
			const paramsStr = isString(params) ? params : mapItem(filterItem(objectKeys(params), (key) => params[key] !== void 0), (key) => `${key}=${encodeURIComponent(params[key])}`).join("&");
			return paramsStr ? +completeURL.includes("?") ? `${completeURL}&${paramsStr}` : `${completeURL}?${paramsStr}` : completeURL;
		};
		/**
		* Deep clone an object.
		*
		* @param obj The object to be cloned.
		* @returns The cloned object.
		*/
		const deepClone = (obj) => {
			if (isArray(obj)) return mapItem(obj, deepClone);
			if (isPlainObject(obj) && obj.constructor === ObjectCls) {
				const clone = {};
				forEach(objectKeys(obj), (key) => {
					clone[key] = deepClone(obj[key]);
				});
				return clone;
			}
			return obj;
		};
		/**
		* alova error class
		*/
		var AlovaError = class extends Error {
			constructor(prefix, message, errorCode) {
				super(message + (errorCode ? `\n\nFor detailed: https://alova.js.org/error#${errorCode}` : ""));
				this.name = `[alova${prefix ? `/${prefix}` : ""}]`;
			}
		};
		/**
		* Custom assertion function that throws an error when the expression is false
		* When errorCode is passed in, a link to the error document will be provided to guide the user to correct it.
		* @param expression Judgment expression, true or false
		* @param message Assert message
		*/
		const createAssert = (prefix = "") => (expression, message, errorCode) => {
			if (!expression) throw newInstance(AlovaError, prefix, message, errorCode);
		};
		const bridgeObject = JSON.parse;
		/**
		* Injects a reference object with `JSON.parse` so that it can be accessed in another module.
		* @param object injecting object
		*/
		const provideReferingObject = (object) => {
			bridgeObject.bridgeData = object;
		};
		const injectReferingObject = () => bridgeObject.bridgeData || {};
		/**
		* Clone a method instance deeply so that the global `beforeRequest` hook can
		* mutate it without affecting the original instance. This avoids side effects
		* when the same method is sent/connected multiple times.
		*
		* The `Method` constructor must be passed in because `@alova/shared` cannot
		* depend on the `alova` package (that would create a circular dependency), and
		* method subclasses such as `HookedMethod`/`LimitedMethod` have their own
		* constructors that must not be instantiated here.
		*/
		var cloneMethod_default = (methodInstance, MethodCls) => {
			const { data, config } = methodInstance;
			const newConfig = { ...config };
			const { headers = {}, params = {} } = newConfig;
			const ctx = getContext(methodInstance);
			newConfig.headers = { ...headers };
			newConfig.params = isString(params) ? params : { ...params };
			return objAssign(newInstance(MethodCls, methodInstance.type, ctx, methodInstance.url, newConfig, data), {
				...methodInstance,
				config: newConfig
			});
		};
		const createEventManager = () => {
			const eventMap = {};
			return {
				eventMap,
				on(type, handler) {
					const eventTypeItem = eventMap[type] = eventMap[type] || [];
					pushItem(eventTypeItem, handler);
					return () => {
						const index = eventTypeItem.indexOf(handler);
						index > -1 && eventTypeItem.splice(index, 1);
					};
				},
				off(type, handler) {
					const handlers = eventMap[type];
					if (!handlers) return;
					if (handler) {
						const index = handlers.indexOf(handler);
						index > -1 && handlers.splice(index, 1);
					} else delete eventMap[type];
				},
				emit(type, event) {
					return mapItem(eventMap[type] || [], (handler) => handler(event));
				}
			};
		};
		const decorateEvent = (onEvent, decoratedHandler) => {
			const emitter = createEventManager();
			const eventType = uuid();
			const eventReturn = onEvent((event) => emitter.emit(eventType, event));
			return (handler) => {
				emitter.on(eventType, (event) => {
					decoratedHandler(handler, event);
				});
				return eventReturn;
			};
		};
		var FrameworkReadableState = class {
			constructor(state, key, dehydrate, exportState) {
				this.s = state;
				this.k = key;
				this.$dhy = dehydrate;
				this.$exp = exportState;
			}
			get v() {
				return this.$dhy(this.s);
			}
			get e() {
				return this.$exp(this.s);
			}
		};
		var FrameworkState = class extends FrameworkReadableState {
			constructor(state, key, dehydrate, exportState, update) {
				super(state, key, dehydrate, exportState);
				this.$upd = update;
			}
			set v(newValue) {
				this.$upd(this.s, newValue);
			}
			get v() {
				return this.$dhy(this.s);
			}
		};
		var QueueCallback = class {
			/**
			* @param [limit=null] no limit if set undefined or null
			* @param [initialProcessing=false]
			*/
			constructor(limit, initialProcessing = false) {
				this.limit = limit;
				this.callbackQueue = [];
				this.isProcessing = false;
				this.interrupt = false;
				this.isProcessing = initialProcessing;
			}
			/**
			* Adds a callback function to the callback queue.
			* If a limit is set and the queue has reached its limit, the callback will not be added.
			* @param callback The callback function to be added to the queue.
			*/
			queueCallback(callback) {
				if (this.limit && this.callbackQueue.length >= this.limit) return;
				this.callbackQueue.push(callback);
				if (!this.isProcessing) this.tryRunQueueCallback();
			}
			/**
			* Tries to run the callbacks in the queue.
			* If there are callbacks in the queue, it removes the first callback and executes it.
			* This method is called recursively until there are no more callbacks in the queue.
			*/
			async tryRunQueueCallback() {
				this.isProcessing = true;
				this.interrupt = false;
				while (this.callbackQueue.length > 0 && !this.interrupt) await this.callbackQueue.shift()?.();
				this.isProcessing = false;
			}
			/**
			* If set the param `state` to true, it will interrupt the current job (whether or not the current processing state is true)
			* If set the param `state` to false, then get on with the rest of the work
			*/
			setProcessingState(state) {
				this.isProcessing = state;
				if (!state) this.tryRunQueueCallback();
				else this.interrupt = true;
			}
		};
		const type = {};
		exports.$self = $self;
		exports.AlovaError = AlovaError;
		exports.FrameworkReadableState = FrameworkReadableState;
		exports.FrameworkState = FrameworkState;
		exports.JSONParse = JSONParse;
		exports.JSONStringify = JSONStringify;
		exports.MEMORY = MEMORY;
		exports.ObjectCls = ObjectCls;
		exports.PromiseCls = PromiseCls;
		exports.QueueCallback = QueueCallback;
		exports.RegExpCls = RegExpCls;
		exports.STORAGE_RESTORE = STORAGE_RESTORE;
		exports.buildCompletedURL = buildCompletedURL;
		exports.buildNamespacedCacheKey = buildNamespacedCacheKey;
		exports.clearTimeoutTimer = clearTimeoutTimer;
		exports.cloneMethod = cloneMethod_default;
		exports.createAssert = createAssert;
		exports.createAsyncQueue = createAsyncQueue;
		exports.createEventManager = createEventManager;
		exports.createSyncOnceRunner = createSyncOnceRunner;
		exports.decorateEvent = decorateEvent;
		exports.deepClone = deepClone;
		exports.defineProperty = defineProperty;
		exports.delayWithBackoff = delayWithBackoff;
		exports.deleteAttr = deleteAttr;
		exports.falseValue = falseValue;
		exports.filterItem = filterItem;
		exports.forEach = forEach;
		exports.getConfig = getConfig;
		exports.getContext = getContext;
		exports.getContextOptions = getContextOptions;
		exports.getHandlerMethod = getHandlerMethod;
		exports.getLocalCacheConfigParam = getLocalCacheConfigParam;
		exports.getMethodInternalKey = getMethodInternalKey;
		exports.getOptions = getOptions;
		exports.getTime = getTime;
		exports.globalToString = globalToString;
		exports.includes = includes;
		exports.injectReferingObject = injectReferingObject;
		exports.instanceOf = instanceOf;
		exports.isAlovaCacheKey = isAlovaCacheKey;
		exports.isArray = isArray;
		exports.isFn = isFn;
		exports.isNumber = isNumber;
		exports.isObject = isObject;
		exports.isPlainObject = isPlainObject;
		exports.isSSR = isSSR;
		exports.isSpecialRequestBody = isSpecialRequestBody;
		exports.isString = isString;
		exports.key = key;
		exports.len = len;
		exports.mapItem = mapItem;
		exports.newInstance = newInstance;
		exports.noop = noop;
		exports.nullValue = nullValue;
		exports.objAssign = objAssign;
		exports.objectKeys = objectKeys;
		exports.objectValues = objectValues;
		exports.omit = omit;
		exports.promiseAll = promiseAll;
		exports.promiseCatch = promiseCatch;
		exports.promiseFinally = promiseFinally;
		exports.promiseReject = promiseReject;
		exports.promiseResolve = promiseResolve;
		exports.promiseThen = promiseThen;
		exports.provideReferingObject = provideReferingObject;
		exports.pushItem = pushItem;
		exports.regexpTest = regexpTest;
		exports.setTimeoutFn = setTimeoutFn;
		exports.shift = shift;
		exports.slice = slice;
		exports.sloughConfig = sloughConfig;
		exports.sloughFunction = sloughFunction;
		exports.splice = splice;
		exports.trueValue = trueValue;
		exports.type = type;
		exports.typeOf = typeOf;
		exports.undefinedValue = undefinedValue;
		exports.usePromise = usePromise;
		exports.uuid = uuid;
		exports.valueObject = valueObject;
		exports.walkObject = walkObject;
		module.exports.default = module.exports;
		Object.defineProperty(module.exports, "__esModule", { value: true });
	})))();
	let globalConfigMap = {
		autoHitCache: "global",
		ssr: import_alova_shared_common.isSSR
	};
	/**
	* Set global configuration
	* @param config
	*/
	var globalConfig_default = (config) => {
		globalConfigMap = {
			...globalConfigMap,
			...config
		};
	};
	//#endregion
	//#region src/defaults/cacheLogger.ts
	const titleStyle = "color: black; font-size: 12px; font-weight: bolder";
	/**
	* Default cacheLogger function
	*/
	var cacheLogger_default = (response, methodInstance, cacheMode, tag) => {
		const cole = console;
		const log = (...args) => console.log(...args);
		const { url } = methodInstance;
		const isRestoreMode = cacheMode === import_alova_shared_common.STORAGE_RESTORE;
		const hdStyle = "\x1B[42m%s\x1B[49m";
		const labelStyle = "\x1B[32m%s\x1B[39m";
		const startSep = ` [HitCache]${url} `;
		const endSepFn = () => Array((0, import_alova_shared_common.len)(startSep) + 1).join("^");
		if (globalConfigMap.ssr) {
			log(hdStyle, startSep);
			log(labelStyle, " Cache ", response);
			log(labelStyle, " Mode  ", cacheMode);
			isRestoreMode && log(labelStyle, " Tag   ", tag);
			log(labelStyle, endSepFn());
		} else {
			cole.groupCollapsed ? cole.groupCollapsed("%cHitCache", "padding: 2px 6px; background: #c4fcd3; color: #53b56d;", url) : log(hdStyle, startSep);
			log("%c[Cache]", titleStyle, response);
			log("%c[Mode]", titleStyle, cacheMode);
			isRestoreMode && log("%c[Tag]", titleStyle, tag);
			log("%c[Method]", titleStyle, methodInstance);
			cole.groupEnd ? cole.groupEnd() : log(labelStyle, endSepFn());
		}
	};
	//#endregion
	//#region src/storage/cacheWrapper.ts
	const hitSourceStringCacheKey = (key) => `hss.${key}`;
	const hitSourceRegexpPrefix = "hsr.";
	const hitSourceRegexpCacheKey = (regexpStr) => hitSourceRegexpPrefix + regexpStr;
	const unifiedHitSourceRegexpCacheKey = "$$hsrs";
	const regexpSourceFlagSeparator = "__$<>$__";
	const addItem = (obj, item) => {
		obj[item] = 0;
	};
	/**
	* set or update cache
	* @param namespace namespace
	* @param key stored key
	* @param response Stored response content
	* @param expireTimestamp Timestamp representation of expiration time point
	* @param storage storage object
	* @param tag Storage tags, used to distinguish different storage tags
	*/
	const setWithCacheAdapter = async (namespace, key, data, expireTimestamp, cacheAdapter, hitSource, tag) => {
		if (expireTimestamp > (0, import_alova_shared_common.getTime)() && data) {
			const methodCacheKey = (0, import_alova_shared_common.buildNamespacedCacheKey)(namespace, key);
			await cacheAdapter.set(methodCacheKey, (0, import_alova_shared_common.filterItem)([
				data,
				expireTimestamp === Infinity ? import_alova_shared_common.undefinedValue : expireTimestamp,
				tag
			], Boolean));
			if (hitSource) {
				const hitSourceKeys = {};
				const hitSourceRegexpSources = [];
				(0, import_alova_shared_common.forEach)(hitSource, (sourceItem) => {
					const isRegexp = (0, import_alova_shared_common.instanceOf)(sourceItem, import_alova_shared_common.RegExpCls);
					const targetHitSourceKey = isRegexp ? sourceItem.source + (sourceItem.flags ? regexpSourceFlagSeparator + sourceItem.flags : "") : sourceItem;
					if (targetHitSourceKey) {
						if (isRegexp && !hitSourceKeys[targetHitSourceKey]) (0, import_alova_shared_common.pushItem)(hitSourceRegexpSources, targetHitSourceKey);
						addItem(hitSourceKeys, isRegexp ? hitSourceRegexpCacheKey(targetHitSourceKey) : hitSourceStringCacheKey(targetHitSourceKey));
					}
				});
				const promises = (0, import_alova_shared_common.mapItem)((0, import_alova_shared_common.objectKeys)(hitSourceKeys), async (hitSourceKey) => {
					const targetMethodKeys = await cacheAdapter.get(hitSourceKey) || {};
					addItem(targetMethodKeys, methodCacheKey);
					await cacheAdapter.set(hitSourceKey, targetMethodKeys);
				});
				const saveRegexp = async () => {
					if ((0, import_alova_shared_common.len)(hitSourceRegexpSources)) {
						const regexpList = await cacheAdapter.get(unifiedHitSourceRegexpCacheKey) || [];
						(0, import_alova_shared_common.pushItem)(regexpList, ...hitSourceRegexpSources);
						await cacheAdapter.set(unifiedHitSourceRegexpCacheKey, regexpList);
					}
				};
				await import_alova_shared_common.PromiseCls.all([...promises, saveRegexp()]);
			}
		}
	};
	/**
	* Delete stored response data
	* @param namespace namespace
	* @param key stored key
	* @param storage storage object
	*/
	const removeWithCacheAdapter = async (namespace, key, cacheAdapter) => {
		const methodStoreKey = (0, import_alova_shared_common.buildNamespacedCacheKey)(namespace, key);
		await cacheAdapter.remove(methodStoreKey);
	};
	/**
	* Get stored response data
	* @param namespace namespace
	* @param key stored key
	* @param storage storage object
	* @param tag Store tags. If the tag changes, the data will become invalid.
	*/
	const getRawWithCacheAdapter = async (namespace, key, cacheAdapter, tag) => {
		const storagedData = await cacheAdapter.get((0, import_alova_shared_common.buildNamespacedCacheKey)(namespace, key));
		if (storagedData) {
			const [dataUnused, expireTimestamp, storedTag] = storagedData;
			if (storedTag === tag && (!expireTimestamp || expireTimestamp > (0, import_alova_shared_common.getTime)())) return storagedData;
			await removeWithCacheAdapter(namespace, key, cacheAdapter);
		}
	};
	/**
	* Get stored response data
	* @param namespace namespace
	* @param key stored key
	* @param storage storage object
	* @param tag Store tags. If the tag changes, the data will become invalid.
	*/
	const getWithCacheAdapter = async (namespace, key, cacheAdapter, tag) => {
		const rawData = await getRawWithCacheAdapter(namespace, key, cacheAdapter, tag);
		return rawData ? rawData[0] : import_alova_shared_common.undefinedValue;
	};
	/**
	* clear all cached data
	*/
	const clearWithCacheAdapter = async (cacheAdapters) => import_alova_shared_common.PromiseCls.all(cacheAdapters.map((cacheAdapter) => cacheAdapter.clear()));
	/**
	* query and delete target cache with key and name of source method instance.
	* @param sourceKey source method instance key
	* @param sourceName source method instance name
	* @param cacheAdapter cache adapter
	*/
	const hitTargetCacheWithCacheAdapter = async (sourceKey, sourceName, cacheAdapter) => {
		const sourceNameStr = `${sourceName}`;
		const sourceTargetKeyMap = {};
		const hitSourceKey = hitSourceStringCacheKey(sourceKey);
		sourceTargetKeyMap[hitSourceKey] = await cacheAdapter.get(hitSourceKey);
		let unifiedHitSourceRegexpChannel;
		if (sourceName) {
			const hitSourceName = hitSourceStringCacheKey(sourceNameStr);
			sourceTargetKeyMap[hitSourceName] = await cacheAdapter.get(hitSourceName);
			unifiedHitSourceRegexpChannel = await cacheAdapter.get(unifiedHitSourceRegexpCacheKey);
			const matchedRegexpStrings = [];
			if (unifiedHitSourceRegexpChannel && (0, import_alova_shared_common.len)(unifiedHitSourceRegexpChannel)) {
				(0, import_alova_shared_common.forEach)(unifiedHitSourceRegexpChannel, (regexpStr) => {
					const [source, flag] = regexpStr.split(regexpSourceFlagSeparator);
					if ((0, import_alova_shared_common.newInstance)(import_alova_shared_common.RegExpCls, source, flag).test(sourceNameStr)) (0, import_alova_shared_common.pushItem)(matchedRegexpStrings, regexpStr);
				});
				await import_alova_shared_common.PromiseCls.all((0, import_alova_shared_common.mapItem)(matchedRegexpStrings, async (regexpString) => {
					const hitSourceRegexpString = hitSourceRegexpCacheKey(regexpString);
					sourceTargetKeyMap[hitSourceRegexpString] = await cacheAdapter.get(hitSourceRegexpString);
				}));
			}
		}
		const removeWithTargetKey = async (targetKey) => {
			try {
				await cacheAdapter.remove(targetKey);
				for (const sourceKey in sourceTargetKeyMap) {
					const targetKeys = sourceTargetKeyMap[sourceKey];
					if (targetKeys) (0, import_alova_shared_common.deleteAttr)(targetKeys, targetKey);
				}
			} catch {}
		};
		const accessedKeys = {};
		await import_alova_shared_common.PromiseCls.all((0, import_alova_shared_common.mapItem)((0, import_alova_shared_common.objectKeys)(sourceTargetKeyMap), async (sourceKey) => {
			const targetKeys = sourceTargetKeyMap[sourceKey];
			if (targetKeys) {
				const removingPromises = [];
				for (const key in targetKeys) if (!accessedKeys[key]) {
					addItem(accessedKeys, key);
					(0, import_alova_shared_common.pushItem)(removingPromises, removeWithTargetKey(key));
				}
				await import_alova_shared_common.PromiseCls.all(removingPromises);
			}
		}));
		const unifiedHitSourceRegexpChannelLen = (0, import_alova_shared_common.len)(unifiedHitSourceRegexpChannel || []);
		await import_alova_shared_common.PromiseCls.all((0, import_alova_shared_common.mapItem)((0, import_alova_shared_common.objectKeys)(sourceTargetKeyMap), async (sourceKey) => {
			const targetKeys = sourceTargetKeyMap[sourceKey];
			if (targetKeys) if ((0, import_alova_shared_common.len)((0, import_alova_shared_common.objectKeys)(targetKeys))) await cacheAdapter.set(sourceKey, targetKeys);
			else {
				await cacheAdapter.remove(sourceKey);
				if (sourceKey.includes(hitSourceRegexpPrefix) && unifiedHitSourceRegexpChannel) unifiedHitSourceRegexpChannel = (0, import_alova_shared_common.filterItem)(unifiedHitSourceRegexpChannel, (rawRegexpStr) => hitSourceRegexpCacheKey(rawRegexpStr) !== sourceKey);
			}
		}));
		if (unifiedHitSourceRegexpChannelLen !== (0, import_alova_shared_common.len)(unifiedHitSourceRegexpChannel || [])) await cacheAdapter.set(unifiedHitSourceRegexpCacheKey, unifiedHitSourceRegexpChannel);
	};
	//#endregion
	//#region src/storage/CacheAdapterManager.ts
	const hasFinalizationRegistry = typeof FinalizationRegistry !== "undefined";
	const WARN_THRESHOLD = 20;
	function dedup(entries, mapFn) {
		const seen = /* @__PURE__ */ new Set();
		const result = [];
		for (const entry of entries) {
			const value = mapFn(entry);
			if (!seen.has(value)) {
				seen.add(value);
				result.push(value);
			}
		}
		return result;
	}
	/**
	* Manages cache adapters from active alova instances so that global cache
	* operations (e.g. invalidateCache without a matcher, hitCacheBySource in
	* global mode) can iterate over all living adapters without holding strong
	* references to alova instances themselves.
	*
	* ## Design
	*
	* Adapters are held with **strong references** so they are never
	* half-alive.  The manager tracks which `target` (an alova instance)
	* owns each adapter pair so that removals are O(1).
	*
	* | Path                        | Cleanup                              | Complexity |
	* |-----------------------------|--------------------------------------|------------|
	* | ES2021+ (FinalizationRegistry) | Automatic: target GC → callback → swap-and-pop | O(1) |
	* | Legacy (no FinalizationRegistry) | Manual: `alova.destroy()` → swap-and-pop + warning | O(1) |
	*
	* There is no `sweep()` method — the FinalizationRegistry callback
	* handles dead entries immediately and atomically.
	*/
	var CacheAdapterManager = class {
		constructor() {
			this.l1Entries = [];
			this.l2Entries = [];
			this.l1Map = /* @__PURE__ */ new WeakMap();
			this.l2Map = /* @__PURE__ */ new WeakMap();
			this.warned = false;
			if (hasFinalizationRegistry) this.registry = new FinalizationRegistry((heldValue) => {
				this.swapRemove(this.l1Entries, heldValue.l1Entry);
				this.swapRemove(this.l2Entries, heldValue.l2Entry);
			});
		}
		/**
		* Register a pair of cache adapters for the given target (alova instance).
		* Each target can only be registered once.
		*/
		register(target, l1Cache, l2Cache) {
			if (this.l1Map.has(target) || this.l2Map.has(target)) return;
			const l1Entry = {
				adapter: l1Cache,
				index: this.l1Entries.length
			};
			this.l1Entries.push(l1Entry);
			this.l1Map.set(target, l1Entry);
			const l2Entry = {
				adapter: l2Cache,
				index: this.l2Entries.length
			};
			this.l2Entries.push(l2Entry);
			this.l2Map.set(target, l2Entry);
			if (this.registry) this.registry.register(target, {
				l1Entry,
				l2Entry
			}, target);
			else if (!this.warned && this.l1Entries.length >= WARN_THRESHOLD) {
				this.warned = true;
				console.warn("[alova] FinalizationRegistry is not available in the current environment, cache adapters will remain in memory. Please call `alova.destroy()` when an instance is no longer needed to avoid memory leaks.");
			}
		}
		/**
		* Unregister the adapters associated with `target`.
		* Uses swap-and-pop for O(1) removal.
		*/
		unregister(target) {
			const l1Entry = this.l1Map.get(target);
			if (l1Entry) {
				this.swapRemove(this.l1Entries, l1Entry);
				this.l1Map.delete(target);
			}
			const l2Entry = this.l2Map.get(target);
			if (l2Entry) {
				this.swapRemove(this.l2Entries, l2Entry);
				this.l2Map.delete(target);
			}
			if (this.registry) this.registry.unregister(target);
		}
		/**
		* Swap the entry at the given position with the last element, then pop.
		* This is O(1) and keeps the array tightly packed.
		*/
		swapRemove(entries, entry) {
			const last = entries[entries.length - 1];
			if (last && last !== entry) {
				last.index = entry.index;
				entries[entry.index] = last;
			}
			entries.pop();
		}
		get l1() {
			return dedup(this.l1Entries, (e) => e.adapter);
		}
		get l2() {
			return dedup(this.l2Entries, (e) => e.adapter);
		}
	};
	const cacheManager = new CacheAdapterManager();
	//#endregion
	//#region src/functions/manipulateCache.ts
	const CACHE_POLICY_L2 = "l2";
	const CACHE_POLICY_ALL = "all";
	/**
	* Query cache
	* @param matcher Method instance matcher
	* @returns Cache data, return undefined if not found
	*/
	const queryCache = async (matcher, { policy = CACHE_POLICY_ALL } = {}) => {
		if (matcher && matcher.key) {
			const { id, l1Cache, l2Cache } = (0, import_alova_shared_common.getContext)(matcher);
			const methodKey = (0, import_alova_shared_common.getMethodInternalKey)(matcher);
			const { f: cacheFor, c: controlled, s: store, e: expireMilliseconds, t: tag } = (0, import_alova_shared_common.getLocalCacheConfigParam)(matcher);
			if (controlled) return cacheFor();
			let cachedData = policy !== CACHE_POLICY_L2 ? await getWithCacheAdapter(id, methodKey, l1Cache) : import_alova_shared_common.undefinedValue;
			if (policy === CACHE_POLICY_L2) cachedData = await getWithCacheAdapter(id, methodKey, l2Cache, tag);
			else if (policy === CACHE_POLICY_ALL && !cachedData) {
				if (store && expireMilliseconds(import_alova_shared_common.STORAGE_RESTORE) > (0, import_alova_shared_common.getTime)()) cachedData = await getWithCacheAdapter(id, methodKey, l2Cache, tag);
			}
			return cachedData;
		}
	};
	/**
	* Manually set cache response data. If the corresponding methodInstance sets persistent storage, the cache in the persistent storage will also be checked out.
	* @param matcher Method instance matcher cache data
	*/
	const setCache = async (matcher, dataOrUpdater, { policy = CACHE_POLICY_ALL } = {}) => {
		const batchPromises = ((0, import_alova_shared_common.isArray)(matcher) ? matcher : [matcher]).map(async (methodInstance) => {
			const { hitSource } = methodInstance;
			const { id, l1Cache, l2Cache } = (0, import_alova_shared_common.getContext)(methodInstance);
			const methodKey = (0, import_alova_shared_common.getMethodInternalKey)(methodInstance);
			const { e: expireMilliseconds, s: toStore, t: tag, c: controlled } = (0, import_alova_shared_common.getLocalCacheConfigParam)(methodInstance);
			if (controlled) return;
			let data = dataOrUpdater;
			if ((0, import_alova_shared_common.isFn)(dataOrUpdater)) {
				let cachedData = policy !== CACHE_POLICY_L2 ? await getWithCacheAdapter(id, methodKey, l1Cache) : import_alova_shared_common.undefinedValue;
				if (policy === CACHE_POLICY_L2 || policy === CACHE_POLICY_ALL && !cachedData && toStore && expireMilliseconds(import_alova_shared_common.STORAGE_RESTORE) > (0, import_alova_shared_common.getTime)()) cachedData = await getWithCacheAdapter(id, methodKey, l2Cache, tag);
				data = dataOrUpdater(cachedData);
				if (data === void 0) return;
			}
			return import_alova_shared_common.PromiseCls.all([policy !== CACHE_POLICY_L2 && setWithCacheAdapter(id, methodKey, data, expireMilliseconds(import_alova_shared_common.MEMORY), l1Cache, hitSource), policy === CACHE_POLICY_L2 || policy === CACHE_POLICY_ALL && toStore ? setWithCacheAdapter(id, methodKey, data, expireMilliseconds(import_alova_shared_common.STORAGE_RESTORE), l2Cache, hitSource, tag) : import_alova_shared_common.undefinedValue]);
		});
		return import_alova_shared_common.PromiseCls.all(batchPromises);
	};
	/**
	* invalid cache
	* @param matcher Method instance matcher
	*/
	const invalidateCache = async (matcher) => {
		if (!matcher) {
			await import_alova_shared_common.PromiseCls.all([clearWithCacheAdapter(cacheManager.l1), clearWithCacheAdapter(cacheManager.l2)]);
			return;
		}
		const batchPromises = ((0, import_alova_shared_common.isArray)(matcher) ? matcher : [matcher]).map((methodInstance) => {
			const { id, l1Cache, l2Cache } = (0, import_alova_shared_common.getContext)(methodInstance);
			const { c: controlled, m: cacheMode } = (0, import_alova_shared_common.getLocalCacheConfigParam)(methodInstance);
			if (controlled) return;
			const methodKey = (0, import_alova_shared_common.getMethodInternalKey)(methodInstance);
			return import_alova_shared_common.PromiseCls.all([removeWithCacheAdapter(id, methodKey, l1Cache), cacheMode === import_alova_shared_common.STORAGE_RESTORE ? removeWithCacheAdapter(id, methodKey, l2Cache) : (0, import_alova_shared_common.promiseResolve)()]);
		});
		await import_alova_shared_common.PromiseCls.all(batchPromises);
	};
	/**
	* hit(invalidate) target caches by source method
	* this is the implementation of auto invalidate cache
	* @param sourceMethod source method instance
	*/
	const hitCacheBySource = async (sourceMethod) => {
		const { autoHitCache } = globalConfigMap;
		const { l1Cache, l2Cache } = (0, import_alova_shared_common.getContext)(sourceMethod);
		const sourceKey = (0, import_alova_shared_common.getMethodInternalKey)(sourceMethod);
		const { name: sourceName } = (0, import_alova_shared_common.getConfig)(sourceMethod);
		const cacheAdaptersInvolved = {
			global: [...cacheManager.l1, ...cacheManager.l2],
			self: [l1Cache, l2Cache],
			close: []
		}[autoHitCache];
		if (cacheAdaptersInvolved && (0, import_alova_shared_common.len)(cacheAdaptersInvolved)) await import_alova_shared_common.PromiseCls.all((0, import_alova_shared_common.mapItem)(cacheAdaptersInvolved, (involvedCacheAdapter) => hitTargetCacheWithCacheAdapter(sourceKey, sourceName, involvedCacheAdapter)));
	};
	//#endregion
	//#region src/functions/sendRequest.ts
	const adapterReturnMap = {};
	/**
	* actual request function
	* @param method request method object
	* @param forceRequest Ignore cache
	* @returns response data
	*/
	function sendRequest(methodInstance, forceRequest) {
		let fromCache = import_alova_shared_common.trueValue;
		let requestAdapterCtrlsPromiseResolveFn;
		const requestAdapterCtrlsPromise = (0, import_alova_shared_common.newInstance)(import_alova_shared_common.PromiseCls, (resolve) => {
			requestAdapterCtrlsPromiseResolveFn = resolve;
		});
		const response = async () => {
			const { beforeRequest = import_alova_shared_common.noop, responded, requestAdapter, cacheLogger } = (0, import_alova_shared_common.getOptions)(methodInstance);
			const methodKey = (0, import_alova_shared_common.getMethodInternalKey)(methodInstance);
			const { s: toStorage, t: tag, m: cacheMode, e: expireMilliseconds } = (0, import_alova_shared_common.getLocalCacheConfigParam)(methodInstance);
			const { id, l1Cache, l2Cache, snapshots } = (0, import_alova_shared_common.getContext)(methodInstance);
			const { cacheFor } = (0, import_alova_shared_common.getConfig)(methodInstance);
			const { hitSource: methodHitSource } = methodInstance;
			let cachedResponse = await ((0, import_alova_shared_common.isFn)(cacheFor) ? cacheFor() : forceRequest ? import_alova_shared_common.undefinedValue : getWithCacheAdapter(id, methodKey, l1Cache));
			if (cacheMode === import_alova_shared_common.STORAGE_RESTORE && !cachedResponse && !forceRequest) {
				const rawL2CacheData = await getRawWithCacheAdapter(id, methodKey, l2Cache, tag);
				if (rawL2CacheData) {
					const [l2Response, l2ExpireMilliseconds] = rawL2CacheData;
					await setWithCacheAdapter(id, methodKey, l2Response, l2ExpireMilliseconds, l1Cache, methodHitSource);
					cachedResponse = l2Response;
				}
			}
			const clonedMethod = (0, import_alova_shared_common.cloneMethod)(methodInstance, Method);
			await beforeRequest(clonedMethod);
			const { baseURL, url: newUrl, type, data } = clonedMethod;
			const { params = {}, headers = {}, transform = import_alova_shared_common.$self, shareRequest } = (0, import_alova_shared_common.getConfig)(clonedMethod);
			const namespacedAdapterReturnMap = adapterReturnMap[id] = adapterReturnMap[id] || {};
			const requestBody = clonedMethod.data;
			const requestBodyIsSpecial = (0, import_alova_shared_common.isSpecialRequestBody)(requestBody);
			let requestAdapterCtrls = requestBodyIsSpecial ? import_alova_shared_common.undefinedValue : namespacedAdapterReturnMap[methodKey];
			let responseSuccessHandler = import_alova_shared_common.$self;
			let responseErrorHandler = import_alova_shared_common.undefinedValue;
			let responseCompleteHandler = import_alova_shared_common.noop;
			if ((0, import_alova_shared_common.isFn)(responded)) responseSuccessHandler = responded;
			else if ((0, import_alova_shared_common.isPlainObject)(responded)) {
				const { onSuccess: successHandler, onError: errorHandler, onComplete: completeHandler } = responded;
				responseSuccessHandler = (0, import_alova_shared_common.isFn)(successHandler) ? successHandler : responseSuccessHandler;
				responseErrorHandler = (0, import_alova_shared_common.isFn)(errorHandler) ? errorHandler : responseErrorHandler;
				responseCompleteHandler = (0, import_alova_shared_common.isFn)(completeHandler) ? completeHandler : responseCompleteHandler;
			}
			if (cachedResponse !== void 0) {
				requestAdapterCtrlsPromiseResolveFn();
				clonedMethod.fromCache = import_alova_shared_common.trueValue;
				(0, import_alova_shared_common.sloughFunction)(cacheLogger, cacheLogger_default)(cachedResponse, clonedMethod, cacheMode, tag);
				responseCompleteHandler(clonedMethod);
				return cachedResponse;
			}
			fromCache = import_alova_shared_common.falseValue;
			if (!shareRequest || !requestAdapterCtrls) requestAdapterCtrls = namespacedAdapterReturnMap[methodKey] = requestAdapter({
				url: (0, import_alova_shared_common.buildCompletedURL)(baseURL, newUrl, params),
				type,
				data,
				headers
			}, clonedMethod);
			requestAdapterCtrlsPromiseResolveFn(requestAdapterCtrls);
			/**
			* Process response tasks and do not cache data on failure
			* @param responsePromise Respond to promise instances
			* @param responseHeaders Request header
			* @param callInSuccess Whether to call in success callback
			* @returns Processed response
			*/
			const handleResponseTask = async (handlerReturns, responseHeaders, callInSuccess = import_alova_shared_common.trueValue) => {
				const responseData = await handlerReturns;
				const transformedData = await transform(responseData, responseHeaders || {});
				snapshots.save(methodInstance);
				try {
					await hitCacheBySource(clonedMethod);
				} catch {}
				if ((!requestBody || !requestBodyIsSpecial) && callInSuccess) try {
					await import_alova_shared_common.PromiseCls.all([setWithCacheAdapter(id, methodKey, transformedData, expireMilliseconds(import_alova_shared_common.MEMORY), l1Cache, methodHitSource), toStorage && setWithCacheAdapter(id, methodKey, transformedData, expireMilliseconds(import_alova_shared_common.STORAGE_RESTORE), l2Cache, methodHitSource, tag)]);
				} catch {}
				return (0, import_alova_shared_common.deepClone)(transformedData);
			};
			return (0, import_alova_shared_common.promiseFinally)((0, import_alova_shared_common.promiseThen)(import_alova_shared_common.PromiseCls.all([requestAdapterCtrls.response(), requestAdapterCtrls.headers()]), ([rawResponse, rawHeaders]) => {
				(0, import_alova_shared_common.deleteAttr)(namespacedAdapterReturnMap, methodKey);
				if (!Object.keys(namespacedAdapterReturnMap).length) (0, import_alova_shared_common.deleteAttr)(adapterReturnMap, id);
				return handleResponseTask(responseSuccessHandler(rawResponse, clonedMethod), rawHeaders);
			}, (error) => {
				(0, import_alova_shared_common.deleteAttr)(namespacedAdapterReturnMap, methodKey);
				if (!Object.keys(namespacedAdapterReturnMap).length) (0, import_alova_shared_common.deleteAttr)(adapterReturnMap, id);
				return (0, import_alova_shared_common.isFn)(responseErrorHandler) ? handleResponseTask(responseErrorHandler(error, clonedMethod), import_alova_shared_common.undefinedValue, import_alova_shared_common.falseValue) : (0, import_alova_shared_common.promiseReject)(error);
			}), () => {
				responseCompleteHandler(clonedMethod);
			});
		};
		return {
			abort: () => {
				(0, import_alova_shared_common.promiseThen)(requestAdapterCtrlsPromise, (requestAdapterCtrls) => requestAdapterCtrls && requestAdapterCtrls.abort());
			},
			onDownload: (handler) => {
				(0, import_alova_shared_common.promiseThen)(requestAdapterCtrlsPromise, (requestAdapterCtrls) => requestAdapterCtrls && requestAdapterCtrls.onDownload && requestAdapterCtrls.onDownload(handler));
			},
			onUpload: (handler) => {
				(0, import_alova_shared_common.promiseThen)(requestAdapterCtrlsPromise, (requestAdapterCtrls) => requestAdapterCtrls && requestAdapterCtrls.onUpload && requestAdapterCtrls.onUpload(handler));
			},
			response,
			fromCache: () => fromCache
		};
	}
	//#endregion
	//#region src/Method.ts
	const offEventCallback = (offHandler, handlers) => () => {
		const index = handlers.indexOf(offHandler);
		index >= 0 && handlers.splice(index, 1);
	};
	var Method = class Method {
		static {}
		constructor(type, context, url, config, data) {
			this.dhs = [];
			this.uhs = [];
			this.fromCache = import_alova_shared_common.undefinedValue;
			const abortRequest = () => abortRequest.a();
			abortRequest.a = () => (0, import_alova_shared_common.promiseResolve)();
			type = type.toUpperCase();
			const instance = this;
			const contextOptions = (0, import_alova_shared_common.getContextOptions)(context);
			instance.abort = abortRequest;
			instance.baseURL = contextOptions.baseURL || "";
			instance.url = url;
			instance.type = type;
			instance.context = context;
			const contextConcatConfig = {};
			const mergedLocalCacheKey = "cacheFor";
			const globalLocalCache = (0, import_alova_shared_common.isPlainObject)(contextOptions[mergedLocalCacheKey]) ? contextOptions[mergedLocalCacheKey][type] : import_alova_shared_common.undefinedValue;
			const hitSource = config && config.hitSource;
			(0, import_alova_shared_common.forEach)(["timeout", "shareRequest"], (mergedKey) => {
				if (contextOptions[mergedKey] !== void 0) contextConcatConfig[mergedKey] = contextOptions[mergedKey];
			});
			if (globalLocalCache !== void 0) contextConcatConfig[mergedLocalCacheKey] = globalLocalCache;
			if (hitSource) {
				instance.hitSource = (0, import_alova_shared_common.mapItem)((0, import_alova_shared_common.isArray)(hitSource) ? hitSource : [hitSource], (sourceItem) => (0, import_alova_shared_common.instanceOf)(sourceItem, Method) ? (0, import_alova_shared_common.getMethodInternalKey)(sourceItem) : sourceItem);
				(0, import_alova_shared_common.deleteAttr)(config, "hitSource");
			}
			instance.config = {
				...contextConcatConfig,
				headers: {},
				params: {},
				...config || {}
			};
			instance.data = data;
			instance.meta = config ? config.meta : instance.meta;
			instance.key = instance.generateKey();
		}
		/**
		* Bind download progress callback function
		* @param progressHandler Download progress callback function
		* @version 2.17.0
		* @return unbind function
		*/
		onDownload(downloadHandler) {
			(0, import_alova_shared_common.pushItem)(this.dhs, downloadHandler);
			return offEventCallback(downloadHandler, this.dhs);
		}
		/**
		* Bind upload progress callback function
		* @param progressHandler Upload progress callback function
		* @version 2.17.0
		* @return unbind function
		*/
		onUpload(uploadHandler) {
			(0, import_alova_shared_common.pushItem)(this.uhs, uploadHandler);
			return offEventCallback(uploadHandler, this.uhs);
		}
		/**
		* Send a request through a method instance and return a promise object
		*/
		send(forceRequest = import_alova_shared_common.falseValue) {
			const instance = this;
			const { response, onDownload, onUpload, abort, fromCache } = sendRequest(instance, forceRequest);
			(0, import_alova_shared_common.len)(instance.dhs) > 0 && onDownload((loaded, total) => (0, import_alova_shared_common.forEach)(instance.dhs, (handler) => handler({
				loaded,
				total
			})));
			(0, import_alova_shared_common.len)(instance.uhs) > 0 && onUpload((loaded, total) => (0, import_alova_shared_common.forEach)(instance.uhs, (handler) => handler({
				loaded,
				total
			})));
			const { promise: abortPromise, resolve: abortResolve } = (0, import_alova_shared_common.usePromise)();
			instance.abort.a = () => {
				abort();
				return abortPromise;
			};
			instance.fromCache = import_alova_shared_common.undefinedValue;
			instance.promise = response().then((r) => {
				instance.fromCache = fromCache();
				return r;
			}).finally(() => {
				(0, import_alova_shared_common.setTimeoutFn)(abortResolve);
			});
			return instance.promise;
		}
		/**
		* Set the method name, if there is already a name it will be overwritten
		* @param name method name
		*/
		setName(name) {
			(0, import_alova_shared_common.getConfig)(this).name = name;
		}
		generateKey() {
			return (0, import_alova_shared_common.key)(this);
		}
		/**
		* Bind callbacks for resolve and/or reject Promise
		* @param onfulfilled The callback to be executed when resolving the Promise
		* @param onrejected The callback to be executed when the Promise is rejected
		* @returns Returns a Promise for executing any callbacks
		*/
		then(onfulfilled, onrejected) {
			return (0, import_alova_shared_common.promiseThen)(this.send(), onfulfilled, onrejected);
		}
		/**
		* Bind a callback only for reject Promise
		* @param onrejected The callback to be executed when the Promise is rejected
		* @returns Returns a Promise that completes the callback
		*/
		catch(onrejected) {
			return (0, import_alova_shared_common.promiseCatch)(this.send(), onrejected);
		}
		/**
		* Bind a callback that is called when the Promise is resolved (resolve or reject)
		* @param onfinally Callback executed when Promise is resolved (resolve or reject).
		* @return Returns a Promise that completes the callback.
		*/
		finally(onfinally) {
			return (0, import_alova_shared_common.promiseFinally)(this.send(), onfinally);
		}
	};
	//#endregion
	//#region src/utils/myAssert.ts
	/**
	* Custom assertion function, throws an error when the expression is false
	* @param expression Judgment expression, true or false
	* @param msg assert message
	*/
	const myAssert = (0, import_alova_shared_common.createAssert)();
	//#endregion
	//#region src/defaults/cacheAdapter.ts
	const EVENT_SUCCESS_KEY = "success";
	const memoryAdapter = () => {
		let l1Cache = {};
		const l1CacheEmitter = (0, import_alova_shared_common.createEventManager)();
		return {
			set(key, value) {
				l1Cache[key] = value;
				l1CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "set",
					key,
					value,
					container: l1Cache
				});
			},
			get: (key) => {
				const value = l1Cache[key];
				l1CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "get",
					key,
					value,
					container: l1Cache
				});
				return value;
			},
			remove(key) {
				(0, import_alova_shared_common.deleteAttr)(l1Cache, key);
				l1CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "remove",
					key,
					container: l1Cache
				});
			},
			clear: () => {
				l1Cache = {};
				l1CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "clear",
					key: "",
					container: l1Cache
				});
			},
			emitter: l1CacheEmitter
		};
	};
	const localStorageAdapter = () => {
		const l2CacheEmitter = (0, import_alova_shared_common.createEventManager)();
		const instance = localStorage;
		return {
			set: (key, value) => {
				instance.setItem(key, (0, import_alova_shared_common.JSONStringify)(value));
				l2CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "set",
					key,
					value,
					container: instance
				});
			},
			get: (key) => {
				const data = instance.getItem(key);
				const value = data ? (0, import_alova_shared_common.JSONParse)(data) : data;
				l2CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "get",
					key,
					value,
					container: instance
				});
				return value;
			},
			remove: (key) => {
				instance.removeItem(key);
				l2CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "remove",
					key,
					container: instance
				});
			},
			clear: () => {
				for (let i = instance.length - 1; i >= 0; i -= 1) {
					const key = instance.key(i);
					if (key && (0, import_alova_shared_common.isAlovaCacheKey)(key)) instance.removeItem(key);
				}
				l2CacheEmitter.emit(EVENT_SUCCESS_KEY, {
					type: "clear",
					key: "",
					container: instance
				});
			},
			emitter: l2CacheEmitter
		};
	};
	const placeholderAdapter = () => {
		const l2CacheNotDefinedAssert = () => {
			myAssert(import_alova_shared_common.falseValue, "l2Cache is not defined.");
		};
		return {
			set: () => {
				l2CacheNotDefinedAssert();
			},
			get: () => {
				l2CacheNotDefinedAssert();
				return import_alova_shared_common.undefinedValue;
			},
			remove: () => {
				l2CacheNotDefinedAssert();
			},
			clear: () => {}
		};
	};
	//#endregion
	//#region src/storage/MethodSnapshotContainer.ts
	const SetCls = Set;
	var MethodSnapshotContainer = class {
		constructor(capacity) {
			this.records = {};
			this.occupy = 0;
			myAssert(capacity >= 0, "expected snapshots limit to be >= 0");
			this.capacity = capacity;
		}
		/**
		* Save method instance snapshot
		* @param methodInstance method instance
		*/
		save(methodInstance) {
			const { name } = (0, import_alova_shared_common.getConfig)(methodInstance);
			const { records, occupy, capacity } = this;
			if (name && occupy < capacity) {
				(records[name] = records[name] || (0, import_alova_shared_common.newInstance)(SetCls)).add(methodInstance);
				this.occupy += 1;
			}
		}
		/**
		* Get a Method instance snapshot, which will filter out the corresponding Method instance based on the matcher
		* @param matcher Matching snapshot name, which can be a string or regular expression, or an object with a filter function
		* @returns Array of matched Method instance snapshots
		*/
		match(matcher, matchAll = true) {
			let nameString;
			let nameReg;
			let matchHandler;
			let nameMatcher = matcher;
			if ((0, import_alova_shared_common.isPlainObject)(matcher)) {
				nameMatcher = matcher.name;
				matchHandler = matcher.filter;
			}
			if ((0, import_alova_shared_common.instanceOf)(nameMatcher, import_alova_shared_common.RegExpCls)) nameReg = nameMatcher;
			else if ((0, import_alova_shared_common.isString)(nameMatcher)) nameString = nameMatcher;
			const { records } = this;
			let matches = (0, import_alova_shared_common.newInstance)(SetCls);
			if (nameString) matches = records[nameString] || matches;
			else if (nameReg) (0, import_alova_shared_common.forEach)((0, import_alova_shared_common.filterItem)((0, import_alova_shared_common.objectKeys)(records), (methodName) => nameReg.test(methodName)), (methodName) => {
				records[methodName].forEach((method) => matches.add(method));
			});
			const fromMatchesArray = (0, import_alova_shared_common.isFn)(matchHandler) ? (0, import_alova_shared_common.filterItem)([...matches], matchHandler) : [...matches];
			return matchAll ? fromMatchesArray : fromMatchesArray[0];
		}
	};
	//#endregion
	//#region src/alova.ts
	const typeGet = "GET";
	const typeHead = "HEAD";
	const typePost = "POST";
	const typePut = "PUT";
	const typePatch = "PATCH";
	const typeDelete = "DELETE";
	const typeOptions = "OPTIONS";
	const defaultAlovaOptions = {
		/**
		* GET requests are cached for 5 minutes (300000 milliseconds) by default, and other requests are not cached by default.
		*/
		cacheFor: { [typeGet]: 3e5 },
		/**
		* Share requests default to true
		*/
		shareRequest: import_alova_shared_common.trueValue,
		/**
		* Number of method snapshots, default is 1000
		*/
		snapshots: 1e3
	};
	let idCount = 0;
	var Alova = class {
		constructor(options) {
			const instance = this;
			instance.id = (options.id || (idCount += 1)).toString();
			instance.l1Cache = options.l1Cache || memoryAdapter();
			instance.l2Cache = options.l2Cache || (typeof localStorage !== "undefined" ? localStorageAdapter() : placeholderAdapter());
			instance.options = {
				...defaultAlovaOptions,
				...options
			};
			instance.snapshots = (0, import_alova_shared_common.newInstance)(MethodSnapshotContainer, options.snapshots ?? defaultAlovaOptions.snapshots ?? 0);
		}
		Request(config) {
			return (0, import_alova_shared_common.newInstance)(Method, config.method || typeGet, this, config.url, config, config.data);
		}
		Get(url, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typeGet, this, url, config);
		}
		Post(url, data, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typePost, this, url, config, data);
		}
		Delete(url, data, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typeDelete, this, url, config, data);
		}
		Put(url, data, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typePut, this, url, config, data);
		}
		Head(url, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typeHead, this, url, config);
		}
		Patch(url, data, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typePatch, this, url, config, data);
		}
		Options(url, config) {
			return (0, import_alova_shared_common.newInstance)(Method, typeOptions, this, url, config);
		}
		/**
		* Destroy this alova instance.
		*
		* Removes the instance's cache adapters from the global registry so they
		* can be garbage-collected, and clears the L1 cache. This is especially
		* important in server-side scenarios where an alova instance is created
		* per request — calling `destroy()` after each request prevents memory leaks.
		*/
		destroy() {
			cacheManager.unregister(this);
			this.l1Cache.clear();
		}
	};
	let boundStatesHook = import_alova_shared_common.undefinedValue;
	/**
	* create an alova instance.
	* @param options alova configuration.
	* @returns alova instance.
	*/
	const createAlova = (options) => {
		const alovaInstance = (0, import_alova_shared_common.newInstance)(Alova, options);
		const newStatesHook = alovaInstance.options.statesHook;
		if (boundStatesHook && newStatesHook) myAssert(boundStatesHook.name === newStatesHook.name, "expected to use the same `statesHook`");
		boundStatesHook = newStatesHook;
		const { l1Cache, l2Cache } = alovaInstance;
		cacheManager.register(alovaInstance, l1Cache, l2Cache);
		return alovaInstance;
	};
	//#endregion
	//#region src/promiseStatesHook.ts
	const promiseStatesHook = () => {
		myAssert(boundStatesHook, "`statesHook` is not set in alova instance");
		return boundStatesHook;
	};
	//#endregion
	exports.Method = Method;
	exports.createAlova = createAlova;
	exports.globalConfig = globalConfig_default;
	Object.defineProperty(exports, "globalConfigMap", {
		enumerable: true,
		get: function() {
			return globalConfigMap;
		}
	});
	exports.hitCacheBySource = hitCacheBySource;
	exports.invalidateCache = invalidateCache;
	exports.promiseStatesHook = promiseStatesHook;
	exports.queryCache = queryCache;
	exports.setCache = setCache;
});
