import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPublicBookingStatus } from "../api/public";
import { BadgeCheck, Calendar, CalendarDays, ArrowLeft } from "lucide-react";
import { bookingSuccessPageStyles as s } from "../assets/dummyStyles";

export default function BookingSuccesspage() {
  const [searchParams] = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [message, setMessage] = useState("Verify Your Payment...");

  useEffect(() => {
    const loadBoooking = async () => {
      const sessionId = searchParams.get("session_id");

      if (!sessionId) {
        setMessage("We could not verify the payment. No booking was created");
        return;
      }

      try {
        const { data } = await getPublicBookingStatus({
          session_id: sessionId,
        });

        setBooking(data.booking);
        setMessage(
          data.booking.status === "confirmed" &&
            data.booking.paymentStatus === "paid"
            ? "Payment received. Your booking is confirmed."
            : "We could not verify the payment. No booking was created.",
        );
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            "we could not verify the payment. No booking was created.",
        );
      }
    };

    loadBoooking();
  }, [searchParams]);

  return (
    <div className={s.container}>
      <main className={s.card}>
        <div className={s.iconCircle}>
          <BadgeCheck className={s.checkIcon} />
        </div>
        <p className={s.statusLabel}>payment verification</p>
        <h1 className={s.heading}>{message}</h1>

        {booking && (
          <div className={s.bookingDetails}>
            <div className={s.serviceRow}>
              <CalendarDays className={s.calendarDaysIcon} />
              <p className={s.serviceName}>
                {booking.serviceId?.name || "Appointment"}
              </p>
            </div>
            <p className={s.detailText}>
              {booking.date} • {booking.startTime}-{booking.endTime}
            </p>
            <p className={s.statusText}>
              status: {booking.status.replace("_", " ")}
            </p>
          </div>
        )}

        {booking?.customerCalendarUrl && (
          <a
            href={booking.customerCalendarUrl}
            target="_blank"
            className={s.addToCalendarLink}
          >
            <Calendar className={s.calendarIcon} />
            Add to Google calendar
          </a>
        )}

        <Link
          to={
            searchParams.get("slug") ? `/book/${searchParams.get("slug")}` : "/"
          }
          className={s.backLink}
        >
          <ArrowLeft className={s.backIcon} />
          Back to Bookings Page
        </Link>
      </main>
    </div>
  );
}
