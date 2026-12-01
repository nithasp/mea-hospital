import jsQR from "jsqr";

import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectorRef,
	Component,
	ElementRef,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges,
	ViewChild
} from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { NgxScannerQrcodeComponent, NgxScannerQrcodeModule, ScannerQRCodeResult } from "ngx-scanner-qrcode";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ButtonComponent } from "@ui/button/button.component";

@Component({
	selector: "app-qr-scanner",
	templateUrl: "./qr-scanner.component.html",
	styleUrls: ["./qr-scanner.component.scss"],
	standalone: true,
	imports: [CommonModule, NgxScannerQrcodeModule, ButtonComponent]
})
export class QrScannerComponent extends BaseComponent implements OnChanges, AfterViewInit {
	@ViewChild("action", { static: false }) scanner: NgxScannerQrcodeComponent;

	result: string | null;
	videoStream: MediaStream;
	isCameraLoading = false;
	isForceShutDown = false;
	@Input() stopCameraScanning: boolean;
	@Input() resetCameraScanning: boolean;
	@Input() spaceBottom: boolean = true;
	@Input() classRoot: string = "";
	@Output() cameraTrigger: EventEmitter<string | null> = new EventEmitter<string | null>();
	@Output() isCameraLoaded: EventEmitter<boolean> = new EventEmitter<boolean>();

	constructor(
		private changeDetectorRef: ChangeDetectorRef,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes && !changes["stopCameraScanning"]?.firstChange) {
			if (changes["stopCameraScanning"]?.currentValue) {
				this.stopScanning();
				this.isForceShutDown = true;
			}
		}

		if (changes && !changes["resetCameraScanning"]?.firstChange) {
			if (changes["resetCameraScanning"]?.currentValue && this.stopCameraScanning === true) {
				this.setupCamera();
			}
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setupCamera();
		}, TABLE_LOAD_DELAY);
	}

	setupCamera() {
		if (!navigator.mediaDevices) {
			this.isCameraLoaded.emit(true);
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate(`No media device found.`, {}, "ui"),
				"error"
			);
			return;
		}

		navigator.mediaDevices
			.getUserMedia({ video: true })
			.then(stream => {
				this.videoStream = stream;
				this.startScanning();
			})
			.catch((error: DOMException) => {
				this.isCameraLoaded.emit(true);
				if (error.name === "PermissionDeniedError") {
					// User denied permission
					console.log("Permission to access media devices was denied.");
				} else if (error.name === "NotFoundError") {
					// Media devices not found
					console.log("No media devices found.");
				} else if (error.name === "NotAllowedError") {
					// Media devices not found
					console.log("No media devices allowed.");
				} else {
					// Other errors
					console.error("Error accessing media devices:", error);
				}
			});
	}

	startScanning() {
		this.scanner?.start();
	}

	stopScanning() {
		if (this.scanner?.isStart) {
			this.scanner?.stop();
		}
		if (this.videoStream) {
			this.videoStream.getTracks().forEach(track => track.stop());
		}
		this.result = null;
	}

	emitResult(event: ScannerQRCodeResult[]) {
		console.log({ event });
		const code = event?.[0]?.value;
		if (code) {
			this.result = code;
			this.cameraTrigger.emit(code);
		}
	}
}
