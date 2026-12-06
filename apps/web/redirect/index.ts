// www.policyclash.com: a permanent redirect to the bare domain, keeping the
// path and query. The site has one origin because GitHub sign-in returns to a
// registered callback URL and the session cookie belongs to a single host.
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.host = "policyclash.com";
    return Response.redirect(url.toString(), 301);
  },
} satisfies ExportedHandler;
