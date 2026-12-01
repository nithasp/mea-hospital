import { finalize, forkJoin, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { OperationItemAnesthetistNoteForm } from "@shared/models/forms/operation-anesthetist-note.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { INTRA_OPERATION_FORM_TOKEN } from "../anesthetist-operation/intra-operation/intra-operation-form/intra-operation-form.token";
import { POST_OPERATION_FORM_TOKEN } from "../anesthetist-operation/post-operation/post-operation-form/post-operation-form.token";
import { PRE_OPERATION_FORM_TOKEN } from "../anesthetist-operation/pre-operation/pre-operation-form/pre-operation-form.token";
import { IAnesthetistOperationForm } from "../anesthetist-operation/shared/ui/models/common";

@Component({
	selector: "app-anesthetist-note-v2",
	templateUrl: "./anesthetist-note-v2.component.html",
	styleUrls: ["./anesthetist-note-v2.component.scss"]
})
export class AnesthetistNoteV2Component extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("intraOperationTemplate") private _intraOperationTemplateRef: TemplateRef<any>;
	@ViewChild("preOperationTemplate") private _preOperationTemplateRef: TemplateRef<any>;
	@ViewChild("postOperationTemplate") private _postOperationTemplateRef: TemplateRef<any>;
	@ViewChild(PRE_OPERATION_FORM_TOKEN) private _preOperationFormComponent: IAnesthetistOperationForm;
	@ViewChild(INTRA_OPERATION_FORM_TOKEN) private _intraOperationFormComponent: IAnesthetistOperationForm;
	@ViewChild(POST_OPERATION_FORM_TOKEN) private _postOperationFormComponent: IAnesthetistOperationForm;

	public uploadDocumentEnum = UploadDocumentEnum;
	public isDuplicateCreate: boolean = true;
	public baseInfoFormControl: FormGroup<OperationItemAnesthetistNoteForm>;
	isLoading = true;
	public preFiles: any = [];
	public intraFiles: any = [];
	public postFiles: any = [];

	public requestId: number;
	public tabs: ITab[] = [];
	public selectedTabIndex = 0;

	constructor(
		private fb: FormBuilder,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private activateRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = Number(params.id);
		});

		this.initializeForm();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.updateTabs();
		}, TABLE_LOAD_DELAY);
	}

	updateTabs(): void {
		const tempTabs: ITab[] = [{ label$: of("Pre-op"), contentTemplate: this._preOperationTemplateRef }];
		tempTabs.push({ label$: of("Intra-op"), contentTemplate: this._intraOperationTemplateRef });
		tempTabs.push({ label$: of("Post-op"), contentTemplate: this._postOperationTemplateRef });

		this.tabs = tempTabs;
		this.cdr.detectChanges();
	}

	private initializeForm(): void {
		this.orPatientListWrapperService
			.getUploadOrRequest(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.images_obj.length > 0) {
						response.images_obj.map((img: any) => {
							if (img.module === "anesthetist") {
								if (img.type === "pre_op") this.preFiles.push(img);
								if (img.type === "intra_op") this.intraFiles.push(img);
								if (img.type === "post_op") this.postFiles.push(img);
							}
						});
					}
					this.baseInfoFormControl = this.fb.group({
						pre_files: new FormControl(this.preFiles),
						intra_files: new FormControl(this.intraFiles),
						post_files: new FormControl(this.postFiles)
					});
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onSave() {
		let payload: any[] = [];

		const upload = this.baseInfoFormControl.getRawValue();
		upload.intra_files.map((item: any) => payload.push(item.id));
		upload.pre_files.map((item: any) => payload.push(item.id));
		upload.post_files.map((item: any) => payload.push(item.id));

		this.orPatientListWrapperService
			.uploadMutipleOrRequest(
				this.requestId,
				Array.from(new Set(payload)).filter(item => item !== undefined)
			)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel("Upload Added Successfully");
					this.initializeForm();
				},
				error: (err: { error: { data: string | undefined } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	onSaveForm(): void {
		forkJoin([
			this._preOperationFormComponent.save(),
			this._postOperationFormComponent.save(),
			this._intraOperationFormComponent.save()
		]).pipe(this.pickFirstOrUntil()).subscribe(() => {
			this.utilityService.showSnackBarCloseLabel("Operation Note Updated Successfully");
		});
	}
}
