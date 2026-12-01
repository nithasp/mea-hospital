import { Observable, Subject, of } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IErrorHandlerConfig } from "@shared/models/interfaces/base/IErrorHandlerConfig";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-error-handler",
	standalone: true,
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, CardComponent],
	templateUrl: "./error-handler.component.html",
	styleUrls: ["./error-handler.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ErrorHandlerComponent extends BaseComponent implements OnInit {
	@Input() errorHandlerConfig: IErrorHandlerConfig | IErrorHandlerConfig[];
	@Output() reloadPage = new EventEmitter<void>();

	loadingError$: Subject<{
		errorCode: number;
		errorMessage: string;
		showImage: boolean;
	} | null> = new Subject();

	constructor(private globalErrorHandlerService: GlobalErrorHandlerService, private utilityService: UtilityService) {
		super();
	}

	ngOnInit() {
		let errorConfig: Array<IErrorHandlerConfig> = [];
		if (this.errorHandlerConfig) {
			errorConfig = Array.isArray(this.errorHandlerConfig) ? this.errorHandlerConfig : [this.errorHandlerConfig];
		}
		this.globalErrorHandlerService.loadingError$.pipe(this.pickUntil()).subscribe(data => {
			const index = errorConfig.findIndex(model => model.scope === data.key);
			if (index !== -1) {
				if (data.error.status === 422) {
					this.loadingError$.next(null);
				} else {
					if (errorConfig[index].type === "UI") {
						this.loadingError$.next({
							errorCode: data.error.status,
							errorMessage: this.utilityService.getFirstErrorMessage(data.error.error),
							showImage: errorConfig[index].additionalConfig && !!errorConfig[index].additionalConfig.showImage
						});
					} else {
						this.utilityService.displayErrorSnackbar(data.error, {
							duration: 0
						});
					}
				}
			}
		});
		this.globalErrorHandlerService.clearLoadingError$.pipe(this.pickUntil()).subscribe(() => {
      this.loadingError$.next(null);
		});
	}

	onReload() {
    this.loadingError$.next(null);
		this.reloadPage.emit();
	}
}
