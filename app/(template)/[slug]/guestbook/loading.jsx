import "./loading.scss";

// The guestbook's own loading state (the website's loader says "Loading
// website"). It only shows when loading is slow, so fast loads never flash.
export default function GuestbookLoading() {
  return (
    <main className="guestbook-loading" aria-busy="true">
      <p className="guestbook-loading__text" role="status">
        Opening the guestbook…
      </p>
    </main>
  );
}
