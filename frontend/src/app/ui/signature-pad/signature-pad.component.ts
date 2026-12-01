import SignaturePad, { PointGroup } from "signature_pad";

import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ReferralFormV2CertificatesRequestForm, SignatureGroupForm } from "@shared/models/forms/opd-certificate-and-form.form";
import { ButtonComponent } from "@ui/button/button.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { IconComponent } from "@ui/icon/icon.component";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

@Component({
	selector: "app-signature-pad",
	standalone: true,
	imports: [CommonModule, ButtonComponent, IconComponent, InputSlideToggleComponent, TranslocoModule],
	templateUrl: "./signature-pad.component.html",
	styleUrls: ["./signature-pad.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class SignaturePadComponent extends BaseUiComponent implements AfterViewInit {
	@ViewChild("signatureCanvas") signatureCanvas: ElementRef;
	@Output()
	contentChange = new EventEmitter<string>();
	@Input() formGroup: FormGroup<SignatureGroupForm>;
	@Input() isAutoSwitch = false;
	@Input() isView: boolean = false;
	@Input() isTopContent: boolean = false;
	@Input() dataURL: string;
	signaturePad: SignaturePad;
	undoedData: PointGroup[] = [];
  @Input() formSignature: any;
  public editMode :boolean=false;

	constructor() {
		super();
	}
  ngOnInit() {
    this.dataURL = this.formSignature.value;
    if(this.dataURL)
    {
    this.editMode= true;
    }
  
}

	ngAfterViewInit() {
		setTimeout(() => {
			this.initSignaturePad();
		}, 1000);
	}

	private initSignaturePad() {
		this.signaturePad = new SignaturePad(this.signatureCanvas.nativeElement);
		this.resizeCanvas(this.signatureCanvas.nativeElement);
		this.signaturePad.addEventListener("endStroke", this.onBlurEvent);
	}

	onClear() {
		this.signaturePad.clear();
		this.formGroup.controls.signBase64.setValue(null);
	}

	onUndo() {
		let data = this.signaturePad.toData();
		if (data) {
			const undoItem = data.pop();
			this.undoedData.push(undoItem as PointGroup);
			this.signaturePad.fromData(data);
		}
	}

	onRedo() {
		let data = this.signaturePad.toData();
		if (data && this.undoedData.length) {
			const redoItem = this.undoedData.pop();
			data.push(redoItem as PointGroup);
			this.signaturePad.fromData(data);
		}
	}

	resizeCanvas(canvas: HTMLCanvasElement) {
		const canvasParent = canvas?.parentElement;
		canvas.width = canvasParent?.offsetWidth as number;
	}

	onBlurEvent = () => {
		const croppedCanvas = this.trimCanvas(this.signatureCanvas.nativeElement);
		const base64 = croppedCanvas.toDataURL();
		this.formGroup.controls.signBase64.setValue(base64);
		this.formGroup.updateValueAndValidity();
	};

	trimCanvas(canvas: HTMLCanvasElement) {
		const croppedCanvas = document.createElement("canvas");
		const croppedCtx = croppedCanvas.getContext("2d") as CanvasRenderingContext2D;
		croppedCanvas.width = canvas.width;
		croppedCanvas.height = canvas.height;
		croppedCtx.drawImage(canvas, 0, 0);
		const context = canvas.getContext("2d") as CanvasRenderingContext2D;

		const topLeft = {
			x: croppedCanvas.width,
			y: croppedCanvas.height,
			update(x: number, y: number) {
				this.x = Math.min(this.x, x);
				this.y = Math.min(this.y, y);
			}
		};

		const bottomRight = {
			x: 0,
			y: 0,
			update(x: number, y: number) {
				this.x = Math.max(this.x, x);
				this.y = Math.max(this.y, y);
			}
		};

		const imageData = croppedCtx.getImageData(0, 0, croppedCanvas.width, croppedCanvas.height);

		for (let x = 0; x < croppedCanvas.width; x++) {
			for (let y = 0; y < croppedCanvas.height; y++) {
				const alpha = imageData.data[y * (croppedCanvas.width * 4) + x * 4 + 3];
				if (alpha !== 0) {
					topLeft.update(x, y);
					bottomRight.update(x, y);
				}
			}
		}

		const width = bottomRight.x - topLeft.x;
		const height = bottomRight.y - topLeft.y;

		const croppedImage = croppedCtx.getImageData(topLeft.x, topLeft.y, width, height);
		croppedCanvas.width = width;
		croppedCanvas.height = height;
		croppedCtx.putImageData(croppedImage, 0, 0);

		return croppedCanvas;
	}
}
