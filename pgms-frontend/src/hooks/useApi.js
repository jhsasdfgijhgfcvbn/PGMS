import { useState, useEffect, useCallback, useRef } from "react";
import api from "../api/axios";
import { getErrorMessage } from "../utils/getErrorMessage";
import toast from "react-hot-toast";

/**
 * useApi — stable GET hook, no infinite re-fetch loop
 * URL params baked into the URL string to avoid object reference churn.
 *
 * Usage:
 *   const { data, loading, refetch } = useApi("/owner/home");
 *   const { data } = useApi(`/owner/rents?month=${month}&status=${tab}`);
 */
export const useApi = (url, options = {}) => {
  const {
    immediate      = true,
    params         = null,
    showErrorToast = true,
  } = options;

  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(!!immediate);
  const [error,   setError]   = useState(null);
  const abortRef = useRef(null);

  // Stringify params once so useCallback dep is stable
  const paramsStr = params ? JSON.stringify(params) : null;

  const fetch = useCallback(async (overrideParams) => {
    if (!url) return;
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError(null);
    try {
      const resolvedParams = overrideParams ?? (paramsStr ? JSON.parse(paramsStr) : null);
      const res = await api.get(url, {
        params: resolvedParams,
        signal: abortRef.current.signal,
      });
      setData(res.data);
      return res.data;
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return;
      const msg = getErrorMessage(err);
      setError(msg);
      if (showErrorToast) toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [url, paramsStr, showErrorToast]); 

  useEffect(() => {
    if (immediate) fetch();
    return () => abortRef.current?.abort();
  }, [immediate, fetch]);

  return { data, loading, error, refetch: fetch, setData };
};

/**
 * useMutation — POST / PUT / DELETE
 */
export const useMutation = (method, url, options = {}) => {
  const { onSuccess, onError, successMessage } = options;
  const [loading, setLoading] = useState(false);

  const mutate = useCallback(async (payload, urlOverride) => {
    setLoading(true);
    try {
      const res = await api[method.toLowerCase()](urlOverride ?? url, payload);
      if (successMessage) toast.success(successMessage);
      onSuccess?.(res.data);
      return res.data;
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
      onError?.(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [method, url, onSuccess, onError, successMessage]);

  return { mutate, loading };
};