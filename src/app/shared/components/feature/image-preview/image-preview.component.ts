import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { finalize } from "rxjs";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-image-preview",
	standalone: true,
	imports: [CommonModule, TranslocoModule],
	templateUrl: "./image-preview.component.html",
	styleUrls: ["./image-preview.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ImagePreviewComponent extends BaseComponent implements OnInit {
	@Input() imageId: number;
	@Input() altText: string = "Image Content";
	@Input() width: string = "10rem";
	@Input() height: string = "10rem";
	@Input() imageClass: string = "object-cover";

	@Input() isAsync: boolean = true;
	@Input() blob: Blob;
	@Input() filePath: string;
  @Input() apiUrl: string;

	@Output() imageLoadingHandler: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() imageLoadingError: EventEmitter<boolean> = new EventEmitter<boolean>();

	public isLoading: boolean;
	public isImageError: string;

	constructor(private sharedService: SharedWrapperService) {
		super();
	}

	ngOnInit(): void {
    this.apiUrl = this.apiUrl ? `${this.apiUrl}/${this.imageId}/download` : `bucket/${this.imageId}`;
		if (this.isAsync && !this.filePath) {
			this.isLoading = true;
			this.imageLoadingHandler.emit(true);

			this.fetchImage();
		}

		if (this.blob) {
			this.filePath = URL.createObjectURL(this.blob);
		}
	}

	public fetchImage() {
		this.sharedService
			.getDocuments("application/image", this.apiUrl)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false, this.imageLoadingHandler.emit(false)))
			)
			.subscribe({
				next: res => {
					this.filePath = URL.createObjectURL(res);
				},
				error: err => {
					this.isImageError = "img_load_err";
					this.imageLoadingError.emit(true);
				}
			});
	}
}
