import {
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	Input,
	OnInit,
	TemplateRef,
	ViewChild
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { DIALOG_WIDTH, MODAL_WIDTH, PDF_MIME_TYPE } from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import { deepClone, formatDate } from "@shared/functions";
import {
	IIpdDischargeSummaryForm,
	UPLOAD_DOCUMENT_NOTE_MAXLENGTH_VALIDATOR
} from "@shared/models/forms/ipd-discharge-summary.form";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IpdDischargeSummaryWrapperService } from "@shared/services/local-services/wrapper/ipd-discharge-summary-wrapper.service";
import {
	BehaviorSubject,
	catchError,
	filter,
	finalize,
	map,
	merge,
	Observable,
	of,
	shareReplay,
	startWith,
	Subject,
	switchMap,
	takeUntil,
	tap
} from "rxjs";
import { DialogBasicWrapperComponent } from "src/app/features/design-system/modal-demo/dialog-demo-wrapper/dialog-wrapper-demo.component";
import { IUploadDocumentOutput } from "./upload-docutment-output";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { FilePondErrorDescription } from "filepond";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { ActivatedRoute } from "@angular/router";

@Component({
	selector: "app-upload-document",
	templateUrl: "./upload-document.component.html",
	styleUrls: ["./upload-document.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class UploadDocumentComponent extends BaseComponent implements OnInit, IUploadDocumentOutput {
	@Input({ required: true }) form: FormGroup<IIpdDischargeSummaryForm>;

	@ViewChild("printPanelTemplate") private _printPanelTemplate: TemplateRef<any>;

	protected fileReset: boolean = false;
	protected fileProcessing: boolean = false;
	protected uploadedFiles$: BehaviorSubject<Array<IUploadedFile>> = new BehaviorSubject<Array<IUploadedFile>>([]);
	protected selectedFile$: Subject<IUploadedFile | undefined> = new Subject();
	protected pdfRendering: boolean = false;
	protected panelDischargeSummaryControl: FormControl<boolean | null> = new FormControl();
	protected panelMedicalCertificateOfCauseOfDeathControl: FormControl<boolean | null> = new FormControl();

	protected readonly UploadDocumentEnum = UploadDocumentEnum;
	protected readonly PDF_MIME_TYPE = PDF_MIME_TYPE;
	protected readonly UPLOAD_DOCUMENT_NOTE_MAXLENGTH_VALIDATOR = UPLOAD_DOCUMENT_NOTE_MAXLENGTH_VALIDATOR;
  isViewOnly: boolean=false;
	constructor(
		private _matDialog: MatDialog,
		private _ipdDischargeSummaryWrapperService: IpdDischargeSummaryWrapperService,
		private _authenticationService: AuthenticationService,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
    private _activatedRoute: ActivatedRoute,
	) {
		super();
	}

	ngOnInit() {
    this.isViewOnly = this._activatedRoute.snapshot.data["isViewOnly"] ?? false;
		this.refreshUploadedList();
	}

	public refreshUploadedList(): void {
		this._mapInitialFile();
	}

	protected openPrintTemplate(): void {
		this.panelDischargeSummaryControl.disable();
		this.panelMedicalCertificateOfCauseOfDeathControl.disable();

		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					fetchApi: (filters: { id: number; language: number; languageName: string }) => {
						return this._ipdDischargeSummaryWrapperService.printTemplate({
							th_lang: filters.languageName === LanguageValueEnum.THAI
						});
					},
					filters: {
						id: 0
					},
					panelTemplate: this._printPanelTemplate,
					printButtonText$: merge(
						this.panelDischargeSummaryControl.valueChanges.pipe(map(res => "DISCHARGE_SUMMARY")),
						this.panelMedicalCertificateOfCauseOfDeathControl.valueChanges.pipe(
							map(res => "DISCHARGE_SUMMARY_CAUSE_OF_DEATHE")
						)
					).pipe(
						startWith("DISCHARGE_SUMMARY" as any),
						tap((res: "DISCHARGE_SUMMARY" | "DISCHARGE_SUMMARY_CAUSE_OF_DEATHE") => {
							if (res === "DISCHARGE_SUMMARY" && this.panelDischargeSummaryControl.value) {
								dialog.componentInstance.selectedPdf = 0;
								dialog.componentInstance.printIndex = 0;
							} else if (
								res === "DISCHARGE_SUMMARY_CAUSE_OF_DEATHE" &&
								this.panelMedicalCertificateOfCauseOfDeathControl.value
							) {
								dialog.componentInstance.selectedPdf = 1;
								dialog.componentInstance.printIndex = 1;
							} else if (this.panelMedicalCertificateOfCauseOfDeathControl.value) {
								dialog.componentInstance.selectedPdf = 1;
								dialog.componentInstance.printIndex = 1;
							} else {
								dialog.componentInstance.selectedPdf = 0;
								dialog.componentInstance.printIndex = undefined;
							}
						}),
						map((res: "DISCHARGE_SUMMARY" | "DISCHARGE_SUMMARY_CAUSE_OF_DEATHE") => {
							dialog.componentInstance.isPrintAll = false;

							if (this.panelDischargeSummaryControl.value && this.panelMedicalCertificateOfCauseOfDeathControl.value) {
								dialog.componentInstance.isPrintAll = true;

								return this._translocoService.translate(
									"print_all_count",
									{
										count: 2
									},
									"ipd"
								);
							} else if (
								this.panelDischargeSummaryControl.value ||
								this.panelMedicalCertificateOfCauseOfDeathControl.value
							) {
								return this._translocoService.translate(
									"print_all_count",
									{
										count: 1
									},
									"ipd"
								);
							} else {
								return this._translocoService.translate(
									"print",
									{
										count: 1
									},
									"ipd"
								);
							}
						})
					),
					showTemplatePaginator: true
				}
			}
		);

		dialog.componentInstance.isPdfRendered$.pipe(takeUntil(dialog.afterClosed())).subscribe(res => {
			if (res) {
				this.panelDischargeSummaryControl.enable({ emitEvent: false });
				this.panelMedicalCertificateOfCauseOfDeathControl.enable({ emitEvent: false });
			} else {
				this.panelDischargeSummaryControl.disable({ emitEvent: false });
				this.panelMedicalCertificateOfCauseOfDeathControl.disable({ emitEvent: false });
			}
		});

		dialog.afterClosed().pipe(this.pickFirstOrUntil()).subscribe(() => {
			this.panelDischargeSummaryControl.reset();
			this.panelMedicalCertificateOfCauseOfDeathControl.reset();
		});
	}

	protected pdfPageRendered(e: CustomEvent) {
		this.pdfRendering = false;
		this._cdr.markForCheck();
	}

	protected openPreviewFile(data: IUploadedFile | undefined = undefined): void {
		if (data?.type === "application/pdf") this.pdfRendering = true;

		this.selectedFile$.next(data);
	}

	protected downloadFile(data: IUploadedFile, blob: Blob): void {
		const link = document.createElement("a");
		link.href = URL.createObjectURL(blob);
		link.download = data.name;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	}

	protected openDeleteDialog(data: IUploadedFile, index: number): void {
		const dialogRef = this._matDialog.open(DialogBasicWrapperComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH
		});
		dialogRef.componentInstance.description = this._translocoService.translate(
			"are_you_sure_you_want_to_delete_this_file",
			{},
			"ipd"
		);
		dialogRef.componentInstance.title = this._translocoService.translate("delete_template_file", {}, "ipd");
		dialogRef
			.afterClosed()
			.pipe(
				this.pickFirstOrUntil(),
				filter((res: "cancel" | "delete") => res === "delete"),
				tap(() => {
					this.fileProcessing = true;
					this._cdr.markForCheck();
				}),
				switchMap(res => {
					return this.form.value.id ? of(true) : this._ipdDischargeSummaryWrapperService.deleteTemplateFile(data.id);
				}),
				finalize(() => {
					this.fileProcessing = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate("template_file_delete_successfully", {}, "ipd");
					this._utilityService.showSnackBarCloseLabel(message);

					const currentFiles = this.uploadedFiles$.value;
					currentFiles.at(index)!.isDeleted = true;

					this.form.controls.uploadedDocuments.setValue(
						currentFiles.map(element => {
							return {
								id: element.id,
								is_active: element.isDeleted ? 0 : 1
							} as any;
						})
					);
					this.form.controls.uploadedDocuments.markAsDirty();
					this.uploadedFiles$.next(currentFiles);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected openPrintDialog(data: IUploadedFile, blob: Blob): void {
		const self = this;
		const blobURL = URL.createObjectURL(blob);
		const iframe = document.createElement("iframe");

		document.body.appendChild(iframe);
		data.isPrinting = true;

		iframe.style.display = "none";
		iframe.src = blobURL;
		iframe.onload = function () {
			setTimeout(function () {
				iframe.focus();
				iframe?.contentWindow?.print();
				data.isPrinting = false;

				self._cdr.markForCheck();
			}, 0);
		};
	}

	protected onUploadFileError(err: FilePondErrorDescription): void {
		if ((err as any).main === "File is too large") {
			const message = this._translocoService.translate(
				"template_file_uploaded_exceed_maximum_error",
				{
					size: `50 MB`
				},
				"ipd"
			);
			this._utilityService.displayErrorSnackbarWithMessage(message);
		}
	}

	protected fileProcessed(processedFile: { id: string; data: any }) {
		const file: File = processedFile.data.file.file;

		const message = this._translocoService.translate("template_file_upload_successfully", {}, "ipd");
		this._utilityService.showSnackBarCloseLabel(message);

		this.uploadedFiles$.next([
			...this.uploadedFiles$.value,
			{
				id: Number(processedFile.id),
				name: file.name,
				updatedBy: this._authenticationService.currentUser.username,
				updatedAt: formatDate(file.lastModified as any, `${DAYJS_DATE_FORMAT} ${TIME_PAYLOAD_FORMAT}`),
				type: file.type as any,
				data$: this._ipdDischargeSummaryWrapperService.getImageFromBucket(file.type, Number(processedFile.id)).pipe(
					shareReplay(),
					catchError(err => {
						this._utilityService.displayErrorSnackbarWithMessage(err.error.data);

						throw err;
					})
				),
				isPrinting: false,
				isDeleted: false
			}
		]);

		const currentFiles = deepClone(this.form.value.uploadedDocuments) ?? [];
		this.form.controls.uploadedDocuments.setValue([
			...currentFiles,
			{
				id: processedFile.id
			} as any
		]);
		this.form.controls.uploadedDocuments.markAsDirty();
	}

	private _mapInitialFile(): void {
		const imageDataList: Array<IUploadedFile> = [];

		for (const imageFile of this.form?.value.uploadedDocuments ?? []) {
			const fileType = imageFile.original_file_name.slice(imageFile.original_file_name.length - 3);
			const mimeType = fileType === "pdf" ? PDF_MIME_TYPE : fileType === "png" ? "image/png" : "image/jpeg";

			imageDataList.push({
				id: imageFile.id,
				name: imageFile.original_file_name,
				updatedBy: imageFile.updated_by_name,
				updatedAt: imageFile.updated_at!,
				type: mimeType,
				data$: this._ipdDischargeSummaryWrapperService.getImageFromBucket(mimeType, imageFile.id).pipe(
					shareReplay(),
					catchError(err => {
						this._utilityService.displayErrorSnackbarWithMessage(err.error.data);

						throw err;
					})
				),
				isPrinting: false,
				isDeleted: false
			});
		}

		this.uploadedFiles$.next(imageDataList);
	}
}

interface IUploadedFile {
	id: number;
	name: string;
	updatedBy: string | undefined;
	updatedAt: string;
	type: "image/jpeg" | "image/png" | "application/pdf";
	data$: Observable<Blob>;
	isPrinting: boolean;
	isDeleted: boolean;
}
