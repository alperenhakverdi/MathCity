// Phaser 3.90's ParseXML declaration includes the legacy Microsoft.XMLDOM
// return type. No constructor or runtime support is provided in Chromium.
interface ActiveXObject {
  loadXML(xml: string): boolean
}
