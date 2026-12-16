"use client";

import { useEffect } from "react";
import { rememberBrowserEnquirySource } from "@/lib/enquiry-source";

export function EnquiryAttribution() {
  useEffect(() => { rememberBrowserEnquirySource(); }, []);
  return null;
}
