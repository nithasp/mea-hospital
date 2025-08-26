import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { Observable, finalize } from "rxjs";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { DomSanitizer } from "@angular/platform-browser";

@Component({
	selector: "app-image-preview-v2",
	standalone: true,
	imports: [CommonModule, TranslocoModule],
	templateUrl: "./image-preview.v2.component.html",
	styleUrls: ["./image-preview.v2.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ImagePreviewV2Component extends BaseComponent implements OnInit, OnChanges {
	@ViewChild("imageElement") imageElement: ElementRef;

	@Input() imageId: number;
	@Input() altText: string = "Image Content";
	@Input() width: string = "10rem";
	@Input() height: string = "10rem";
	@Input() imageClass: string = "object-cover";
	@Input() styles: any = {};

	@Input() isAsync: boolean = true;
	@Input() blob: Blob;
	@Input() filePath: string;
	@Input() params: any;
  @Input() apiCall: ((params: any) => Observable<any>) | null;
	@Input() apiResultType: "blob" | "base64" = "base64";

	@Output() onClick: EventEmitter<Event> = new EventEmitter();
	@Output() onMouseMove: EventEmitter<Event> = new EventEmitter();
	@Output() onMouseLeave: EventEmitter<Event> = new EventEmitter();

	public isLoading: boolean;
	public isImageError: string;
	public styleList: any = {};

	constructor(private sharedService: SharedWrapperService, private sanitizer: DomSanitizer) {
		super();
	}

	ngOnInit(): void {
		if (this.blob) {
			this.filePath = URL.createObjectURL(this.blob);
		}
	}

	ngOnChanges(changes: SimpleChanges): void {
		if(changes["filePath"]) {
			if (this.isAsync) {
				this.isLoading = true;

				this.fetchImage();
			}
		}


		if(changes["style"] || changes["width"] || changes["height"]) {
			this.styleList = {
				...this.styles,
				'max-width': this.width,
				width: this.width,
				height: this.height
			}
		}
	}

	public fetchImage() {
		if(!this.apiCall) return;
		this.apiCall(this.params)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					if(this.apiResultType === "base64") {
						const byteCharacters = atob(res);
						const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
						const byteArray = new Uint8Array(byteNumbers);
						const blob = new Blob([byteArray], { type: "image/png" });
						this.filePath = URL.createObjectURL(blob);
					} else {
						this.filePath = URL.createObjectURL(res);
					}
				},
				error: err => {
					if(this.filePath) {
						try {
							const img = new Image();

							// Set the source of the image
							img.src = this.filePath;

							// Handle image loading errors
							img.onerror = () => {
								this.isImageError = "img_load_err";
								console.error('Failed to load image.');
							};
						} catch (error) {
							this.isImageError = "img_load_err";
						}
					} else {
						this.isImageError = "img_load_err";
					}
				}
			});
	}
}
