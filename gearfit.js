// How gear fits each hero, frame by frame. Made by a script, so not meant to be read.
//   m   a picture the size of the hero's strip that marks what to take off first: red is their own hat, green is what they hold
//   at  four letters a frame (a = 0, b = 1, ...): the middle and bottom row of a hat, then the column and row of the hand
// Cast is the Mage's spell (MAGE_CAST in anim.js).
const GEAR_FIT = {
  Mage: {
    at: "omwromwromwromwrolwrolwrolwrolwrolwrolwrolwromwromwromwromwromwr",
    m: "iVBORw0KGgoAAAANSUhEUgAAAeAAAAAcAgMAAADEnYTQAAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAAT9JREFUeNrtlDFOwzAUhj9baVV5qkSzZwaJmdEnQB44kGdO4b0LIxfgCowoc6d2i1SUMDikfm1Ko6qUgfxL9Om999myk8CYs+N/qBUXN/5elHUAuAUAE2VTVNZRAIuJaO6ij3o1KOsMcTiQYhGAJscAvFkC8PkksMkxJbBxpM2d6rHfTEBDkxMCsHHGkOLKxM2FAKxVrDLv0O+qYNLmjXuWKnOAfWcxO3H6esDdn3wvWkkZu2sAqhapAUVGCcyx3/ghUVSn6ezOfIgaFFMPMOeV6GrxASBrd2+p8BLpwTqd3VMJ1JBR4wELVXQlqBzKeshhUXmJHMN+lcQM5VD375DDTck+NrCcAWu2L7dDsV8lMRPDd+wjy3gp2/Y5CPtVErNTrnMyZJf6r/7s/2/hMVfOTP7ar4Hj5zQuPC58sXwBfrKjNVvRq0sAAAAASUVORK5CYII=",
  },
  Starfarer: {
    at: "piwuphwsphwrphwsphwtpiwvpjwwpjwv",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAAFlJREFUeNpjYBjZIABCsWLnYgFMCGlGFggt4ICNCzMLXTNUmoURIuQggI0LMwvNXQyhAUT4iTUUQotC3RXCwMDAwsDAsJqYAPkNVeXwG8Vdo2AUjIJRMJAAAKohCEBXnVUJAAAAAElFTkSuQmCC",
  },
  Sage: {
    at: "omxtomxsomxsonxtonxtonxuonxuomxt",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAANZJREFUeNrtk8ENwjAMRZ+jUPUYIXHnBmNkAA49dICOkn1YhBHYgUsHQJSD3aIEBEIgLvRfrOfY33WUwqzfahUBkDbD55IWcEAMAHjRvGHhVaAXbRY8AIEINyy8CgxEnfxYhVeBoJM9ahoJAB6pXu8cCeAgQAMILDogwC7de90QKx4/exxVa/Ap82oKtOIOD6c9y5QY9sgGRTs+aDinDCuYim1zALaGWi1rRfOa0LzWY1t6dCmDbdHr6WDpftrRvfES6zLhPnnXefNRwyV9/wfKr3PW3+gKOsQgHejK5W8AAAAASUVORK5CYII=",
  },
  Scholar: {
    at: "pjvrpjvrpjvspkvspkvsokvsokurpjvr",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAAMZJREFUeNrt1LFtwzAUhOGPBAUEqVQ4vUvDU3AEFdE+GsWlkSyRvdKkECPCjOw4MOAmvubhyOP/pEdBPPRnjQPoxhN7Wd2ISJBAL1Ntw3p5BWHMNRzPshtWDiDpaySyETJCtmGxlzWHI5keicBiG1bHAIPOEk68z7DPUktpWD3JvJQ/avi/6vu2t9eEn0qdznwk00msQU9Nz10x0zWdt8vJuNZqX7YP1tD1QeIv8BX0z1HdNOf7H17Vc5nUW5nf/M7x+Pjp8gU0lxbbmGkVLwAAAABJRU5ErkJggg==",
  },
  Chronicler: {
    at: "ojxrojxqojxpokxpokxqokxrokxrojxr",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAANtJREFUeNrtkzsOgkAURQ+TKQidCQuY2iVYSesCjKWrsGYpUxp1Fa7E3t6YkBCLecCDgEqoME7zcnM/ufOD31mnHIDk+EFnNBD1UijfzhoyB7pWI+qnzqqLNL2spkV92AEQb53OMr5s9yqr2jlALNp9GA+BklVFd3ql3gBEGxxAWh+E01tLBCqxAbKwV5sEbbYGIAqDNIxoJVCJLXAO2cUl0AKtuLL7FcAuBBZosbowNw6aKY/pb55k7v8+8XcRs7ln+ecyfW/PDttA8+6E8nk9klLmbZS5X10OmV+f/CtuhMZ5kgAAAABJRU5ErkJggg==",
  },
  Bard: {
    at: "okvsnkvrnjwrnjwsokvspkvrpjvrpjvs",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAARxJREFUeNrtkbFqwzAQhr8T8tIsGuS9Y4e+QZbz3KXQPGB3ZVAgD+BCHyCP0N0ZMxQMdYeTHAjB6dYlP9iH9P0n3Z3grn9UqwDI5g8OV7dmd4i2Fr1IMoeo7UcPDmiqu1VQ6RTwxGhXNOW66C0pEqDtOhU8zUszNgnPBh0Aj2y2gKIDlULbAcjbh9gZBHDgkVpZQPKUPoEVQyIw09qDDFv2oGPqR3UEUkbNDay3IOBTX45LGQXG1I+KhykFAIbdeWA+9XBishyOAPvzsDIMOyqTDEy94xmYDhyBdCjYikyBSllnmHpWZYLrbMbX+TeH9vxKFzRi3xXVp30s6/cb1Hp+KLg0/GXBlbhMebpaiLtFzfB9Ff+UuEzvumtJvyL4Tbe5hlcRAAAAAElFTkSuQmCC",
  },
  Tactician: {
    at: "okwrokwqojwqojwrokwrokwpojwpojwq",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAAGpJREFUeNrtkCESgCAUBfcz2CncxvCPYOCYHoL7WLQ7g8WgwGCw/q2788ID4x8CeCAA+mFdW093uHS3ntbVNRo0AF68wNi6ui5R4wwcSVJmbF1TZ9iBE0pn62UForJlkERZ2wPH1jAMA7gAgRokrNHS+oMAAAAASUVORK5CYII=",
  },
  Wanderer: {
    at: "okwrokxqojxqojwrokwrokxqojwqojwr",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAANBJREFUeNrtVDsKwzAMfYgGTE6RsbdpltzHR8mec/Qe2rt09FDcLlbgycYpZGy1CL33bOuHgb+dtAEDAGDGfMRKpX4tNwDAfXk27iJWKrWzHitnKrxQNCnw3iAZwGPz2sKGxGwo/lrSiQxHYscdFUre/NQNo6FCcWIanEFh856uUOzUBqt/sqBCcdWi3kjE4covOlOuzS5NbbVvAVs8tyTyfY3GBnc4uG6n5pKYV5e2ttXcwMB5ZbdhbrBuw3J/w+qGdoZh6Ng+a/DaZNef/Gg/gzU/d+Z23EEAAAAASUVORK5CYII=",
  },
  Cast: {
    at: "onwronwqomwpolwoolypomyqomxromwr",
    m: "iVBORw0KGgoAAAANSUhEUgAAAPAAAAAcAgMAAAAivdr4AAAACVBMVEUAAAD/AAAA/wD0g79+AAAAAXRSTlMAQObYZgAAAVhJREFUeNrdlE1qwzAQhT8JBYSgEGi8LV4GeoGuipddip5I6x6ieFmaTU5kfIIQ70QCchejuLXrQtMSKJ3NMG/evDf+keDSESTZ+a6dZ9WSSp1ROz9rP7J4EhH3Ohb5FBogEgFon7NVCawWAKjKOyewmx0+wc4BqnoEoPMkoC8IBFgtqGtQlddBpGs0qMrXNbBaBAL0RaJFFspvIgXofImGvtDrNdB556SWBTofUhitFUeppQFI07UFfrcKwJL7FlCY8jD6FuQy5eEMlwdhNwCVYAaaBlhSEUBh2gQsuQMNCoNY3TTCBiigAJRHedGyjZVuK9IRDQZ2drA6sfccN0APm61oXRFRHvUQoIDrFoPyqOplsOphY0FGgZz2HLdWujqXt5iBLfXAnsRES0ozqecOxJeh58D4TRF9hlX8yTk+b217gbXt/LA952H04KR/c7f9x+G/+3u+ATv9ZuagzobvAAAAAElFTkSuQmCC",
  },
};
