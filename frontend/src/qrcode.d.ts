// Le paquet `qrcode` n'a pas de types : seule la fonction utilisée par le lien « photo depuis le téléphone » est décrite.
declare module 'qrcode' {
  interface OptionsQr {
    type?: 'svg' | 'utf8' | 'terminal';
    margin?: number;
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
    color?: { dark?: string; light?: string };
  }
  const QRCode: { toString(texte: string, options?: OptionsQr): Promise<string> };
  export default QRCode;
}
