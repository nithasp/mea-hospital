import { ComponentFixture, TestBed } from "@angular/core/testing";

import { BtnsFiltersComponent } from "./btns-filters.component";

describe("BtnsFiltersComponent", () => {
	let component: BtnsFiltersComponent;
	let fixture: ComponentFixture<BtnsFiltersComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [BtnsFiltersComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(BtnsFiltersComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
