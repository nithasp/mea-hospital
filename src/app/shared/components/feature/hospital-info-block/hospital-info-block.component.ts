import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BaseComponent } from "@shared/components/base/base.component";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AddressViewModel } from "@shared/models/view/address.view";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { HospitalClinicStateService } from "@shared/services/local-services/state/hospital-clinic-state.service";
import { finalize } from "rxjs";

@Component({
	selector: "app-hospital-info-block",
	standalone: true,
	imports: [CommonModule, TranslocoModule, BlockInfoComponent, TextInfoComponent, IsEmptyPipe],
	templateUrl: "./hospital-info-block.component.html",
	styleUrls: ["./hospital-info-block.component.scss"],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "shared" },
		HospitalWrapperService,
		HospitalHttpService,
		HospitalClinicStateService
	]
})
export class HospitalInfoBlockComponent extends BaseComponent implements OnChanges {
	@Input() hospitalId: string;
	@Input() hospitalData: HospitalViewModel;

	public hqAddress: AddressViewModel;
	public isLoading: boolean = false;

	constructor(private hospitalWrapperService: HospitalWrapperService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["hospitalId"].currentValue) {
			this.getHospitalDetails();
		}
	}

	private getHospitalDetails() {
		this.isLoading = true;
		this.hospitalWrapperService
			.getHospital(this.hospitalId as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: res => {
					this.hospitalData = res;

					this.hqAddress =
						this.hospitalData.addresses.find(row => row.addressTypeValue == "Headquarter") ??
						this.hospitalData.addresses[0];
				}
			});
	}

	public loaderArray(length: number): Array<any> {
		return length >= 0 ? Array(length) : [];
	}
}
