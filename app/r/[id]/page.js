'use client';
import Home from '../../page';

// Home resolves the restaurant from the pathname already. Retain the exact
// scanned URL so the browser can associate the current page with its metadata.
export default function WhiteLabelPage(){
  return <Home />;
}
