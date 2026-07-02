import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetPropertiesQuery } from "@/redux/api-slice/properties";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setActiveProperty } from "@/redux/slices/propertySlice";
import {
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Pagination,
} from "@/components/ui";
import type { Property } from "@/types";

export function PropertyPicker() {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const activePropertyId = useAppSelector((s) => s.property.activePropertyId);

  const { data, isLoading, isError, refetch } = useGetPropertiesQuery(
    { page },
    { refetchOnMountOrArgChange: true }
  );

  function handleSelect(property: Property) {
    dispatch(setActiveProperty({ id: property.id, name: property.name }));
    navigate("/dashboard");
  }

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-gray-900">
          Select a Property
        </h1>
        <div className="grid gap-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-gray-900">
          Select a Property
        </h1>
        <ErrorState
          message="Failed to load properties. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div>
        <h1 className="mb-4 text-xl font-semibold text-gray-900">
          Select a Property
        </h1>
        <EmptyState
          title="No properties found"
          description="You don't have any properties assigned to your account."
        />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-gray-900">
        Select a Property
      </h1>

      <div className="grid gap-3">
        {data.data.map((property) => (
          <Card
            key={property.id}
            onClick={() => handleSelect(property)}
            selected={activePropertyId === property.id}
          >
            <h3 className="font-medium text-gray-900">{property.name}</h3>
            <p className="mt-1 text-sm text-gray-500">{property.address}</p>
            <p className="mt-2 text-xs text-gray-400">
              {property.unitCount} units
            </p>
          </Card>
        ))}
      </div>

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}
