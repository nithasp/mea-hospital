import { ChangeDetectorRef, Component, inject } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { FileUploadPdfImageComponent } from "@shared/components/wrapper/file-upload-pdf-image/file-upload-pdf-image.component";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { OperationItemAnesthetistNoteForm } from "@shared/models/forms/operation-anesthetist-note.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { TranslocoModule } from "@jsverse/transloco";
import { CommonModule } from "@angular/common";

@Component({
	selector: "app-anesthetist-note",
	templateUrl: "./anesthetist-note.component.html",
	styleUrls: ["./anesthetist-note.component.scss"],
	imports: [
		CommonModule,
		FileUploadPdfImageComponent,
		IconComponent,
		ButtonComponent,
		BlockInfoComponent,
		CardComponent,
		TranslocoModule
	],
	standalone: true
})
export class AnesthetistNoteComponent extends BaseComponent {
	public uploadDocumentEnum = UploadDocumentEnum;
	public isDuplicateCreate: boolean = true;
	public baseInfoFormControl: FormGroup<OperationItemAnesthetistNoteForm>;
	public requestId: number;

	private readonly _cdr: ChangeDetectorRef = inject(ChangeDetectorRef);

	constructor(
		private fb: FormBuilder,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private activateRoute: ActivatedRoute
	) {
		super();
		this.initializeForm();
	}

	ngOnInit(): void {
		this.activateRoute.params.subscribe((params: any) => {
			this.requestId = params.id;
		});
	}

	private initializeForm(): void {
		this.baseInfoFormControl = this.fb.group({
			pre_files: new FormControl([]),
			intra_files: new FormControl([]),
			post_files: new FormControl([])
		});

		this._cdr.markForCheck();
	}

	onSave() {
		let payload: any[] = [];

		const upload = this.baseInfoFormControl.getRawValue();
		upload.intra_files.map((item: any) => payload.push(item.id));
		upload.pre_files.map((item: any) => payload.push(item.id));
		upload.post_files.map((item: any) => payload.push(item.id));

		this.orPatientListWrapperService
			.uploadMutipleOrRequest(this.requestId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel("Upload Added Successfully");
				},
				error: (err: { error: { data: string | undefined } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
