import { QRCodeModule } from "angularx-qrcode";
import { QRCodeElementType, QRCodeVersion } from "angularx-qrcode/lib/types";
import { QRCodeErrorCorrectionLevel } from "qrcode";

import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";

@Component({
	selector: "app-qr-code",
	templateUrl: "./qr-code.component.html",
	styleUrls: ["./qr-code.component.scss"],
	standalone: true,
	imports: [CommonModule, QRCodeModule]
})
export class QrCodeComponent extends BaseComponent {
	@Input() allowEmptyString: boolean;
	@Input() colorDark: string;
	@Input() colorLight: string;
	@Input() cssClass: string;
	@Input() elementType: QRCodeElementType;
	@Input() errorCorrectionLevel: QRCodeErrorCorrectionLevel;
	@Input() imageSrc?: string;
	@Input() imageHeight?: number;
	@Input() imageWidth?: number;
	@Input() margin: number;
	@Input() qrData: string;
	@Input() scale: number;
	@Input() version?: QRCodeVersion;
	@Input() width: number;
	@Input() alt?: string;
	@Input() ariaLabel?: string;
	@Input() title?: string;
}
