import { ChangeDetectionStrategy, Component, Inject, OnInit, signal, WritableSignal } from "@angular/core";
import { CompletePackageDialogInput } from "./complete-package-dialog-input";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { finalize, map, Observable } from "rxjs";
import { PatientOrderWrapperService } from "@shared/services/local-services/wrapper/patient-order-wrapper.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";

@Component({
	selector: "app-complete-package-dialog",
	templateUrl: "./complete-package-dialog.component.html",
	styleUrls: ["./complete-package-dialog.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [PatientOrderWrapperService, { provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class CompletePackageDialogComponent extends BaseComponent implements OnInit {
	protected isLoading: WritableSignal<boolean> = signal(false);
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		map(res => res as TranslationLanguageEnum)
	);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;

	constructor(
		@Inject(MAT_DIALOG_DATA) protected data: CompletePackageDialogInput,
		private _matDialogRef: MatDialogRef<CompletePackageDialogComponent, boolean>,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _patientOrderWrapperService: PatientOrderWrapperService
	) {
		super();
	}

	ngOnInit() {}

	protected confirm(): void {
		this.isLoading.set(true);

		this._patientOrderWrapperService
			.completeActiveMedicalPackage(this.data.packageId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading.set(false);
				})
			)
			.subscribe({
				next: response => {
					const message = this._translocoService.translate(
						"the_medical_package_has_been_completed_successfully",
						{},
						"opd"
					);
					this._utilityService.showSnackBarCloseLabel(message);
					this._matDialogRef.close(true);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
