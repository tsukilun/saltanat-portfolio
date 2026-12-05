// GitHub project Pages lives under /repository; other hosts use the domain root.
export const siteBasePath=(process.env.NEXT_PUBLIC_BASE_PATH||'').replace(/\/+$/,'');
export const sitePath=(path:string)=>`${siteBasePath}${path}`;
