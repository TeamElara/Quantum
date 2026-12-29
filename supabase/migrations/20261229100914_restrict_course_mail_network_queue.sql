-- Outbound HTTP request headers can include the course mail worker credential.
-- Only trusted database roles should have access to pg_net's internal tables.
revoke all on table net.http_request_queue, net._http_response from public, anon, authenticated;
