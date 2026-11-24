import React from 'react'

export default function Footer() {
  return (
    <footer>
      <section>
        <p>Doormat Navigation</p>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/about">About</a></li>
          <li><a href="/menu">Menu</a></li>
          <li><a href="/reservations">Reservations</a></li>
          <li><a href="/order-online">Order Online</a></li>
          <li><a href="/login">Login</a></li>
        </ul>
      </section>
      <section>
        <p>Contact</p>
        <ul>
          <li><address>123 Main Street, Anytown, USA</address></li>
          <li><a href="tel:+11234567890">+1 (123) 456-7890</a></li>
          <li><a href="mailto:info@littlelemon.com">info@littlelemon.com</a></li>
        </ul>
      </section>
      <section>
        <p>Social Media Links</p>
        <ul>
          <li><a href="https://www.facebook.com/littlelemon" target="_blank" rel="noopener noreferrer">Facebook</a></li>
          <li><a href="https://www.instagram.com/littlelemon" target="_blank" rel="noopener noreferrer">Instagram</a></li>
          <li><a href="https://www.twitter.com/littlelemon" target="_blank" rel="noopener noreferrer">Twitter</a></li>
        </ul>
      </section>
    </footer>
  )
}
