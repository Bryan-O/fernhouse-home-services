-- Fernhouse moves from Atlanta to Chicago: the business calendar runs on Central time.
-- Matches TIMEZONE in lib/config.ts. Every "today" check in the database goes through this
-- function (bookable dates, visit generation, "done" not before the visit day).
-- Booking reference years (FH-26-…) keep using Eastern time inside start_booking; they
-- differ only between 11 PM and midnight on New Year's Eve, so that function is left as is.
create or replace function local_today() returns date language sql stable as $$
  select (now() at time zone 'America/Chicago')::date;
$$;
