"""
Layer 1 — Data Loader with Auto-Detection & Caching
"""
import os
import pandas as pd
from pathlib import Path
from typing import Dict, Optional, Tuple
from app.core.config import settings
from app.layer1_ingestion.schemas import TABLE_SCHEMAS


class EnterpriseDataLoader:
    """
    Ingestion engine reading AdventureWorks data, normalizing formats,
    and managing memory cache for downstream layers.
    """
    def __init__(self, csv_dir: Optional[Path] = None):
        self.csv_dir = csv_dir or settings.CSV_DIR
        self._cache: Dict[str, pd.DataFrame] = {}

    def detect_separator(self, file_path: Path) -> str:
        """Auto-detect delimiter (tab vs comma vs pipe)"""
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            first_line = f.readline()
            if "\t" in first_line:
                return "\t"
            elif "+|" in first_line:
                return "+|"
            elif "|" in first_line:
                return "|"
            return ","

    def load_table(self, table_name: str, force_reload: bool = False) -> pd.DataFrame:
        """Load a table by name into memory with column normalization."""
        if not force_reload and table_name in self._cache:
            return self._cache[table_name]

        file_path = self.csv_dir / f"{table_name}.csv"
        if not file_path.exists():
            # Try lowercase or case-insensitive search
            candidates = list(self.csv_dir.glob(f"{table_name}.csv"))
            if not candidates:
                # Return empty frame if table not found
                cols = TABLE_SCHEMAS.get(table_name, [])
                empty_df = pd.DataFrame(columns=cols)
                self._cache[table_name] = empty_df
                return empty_df
            file_path = candidates[0]

        sep = self.detect_separator(file_path)
        cols = TABLE_SCHEMAS.get(table_name, None)

        try:
            if cols:
                df = pd.read_csv(
                    file_path,
                    sep=sep,
                    header=None,
                    names=cols,
                    low_memory=False,
                    on_bad_lines="skip",
                    encoding="utf-8"
                )
            else:
                df = pd.read_csv(
                    file_path,
                    sep=sep,
                    low_memory=False,
                    on_bad_lines="skip",
                    encoding="utf-8"
                )
        except Exception:
            # Fallback with latin-1
            df = pd.read_csv(
                file_path,
                sep=sep,
                header=None if cols else 0,
                names=cols if cols else None,
                low_memory=False,
                on_bad_lines="skip",
                encoding="latin-1"
            )

        # Standard cleanups
        self._clean_dataframe(df, table_name)
        self._cache[table_name] = df
        return df

    def _clean_dataframe(self, df: pd.DataFrame, table_name: str):
        """Sanitize column types and dates"""
        # Convert date columns
        for col in df.columns:
            if "date" in col.lower() and not df[col].empty:
                try:
                    df[col] = pd.to_datetime(df[col], errors="coerce")
                except Exception:
                    pass

        # Numeric conversions
        numeric_hints = ["totaldue", "subtotal", "taxamt", "freight", "unitprice", "linetotal", "rate", "actualcost", "quantity", "orderqty"]
        for col in df.columns:
            if col.lower() in numeric_hints and not df[col].empty:
                df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0.0)

    def preload_core_tables(self) -> Dict[str, Tuple[int, int]]:
        """Preload the vital tables needed by the Digital Twin & Agents"""
        core = [
            "SalesOrderHeader",
            "SalesOrderDetail",
            "PurchaseOrderHeader",
            "PurchaseOrderDetail",
            "Vendor",
            "Product",
            "ProductInventory",
            "WorkOrder",
            "Employee",
            "EmployeePayHistory",
            "BillOfMaterials"
        ]
        stats = {}
        for table in core:
            df = self.load_table(table)
            stats[table] = (len(df), len(df.columns))
        return stats

    def get_summary(self) -> Dict:
        """Return overview of loaded enterprise data sources"""
        loaded = {}
        total_rows = 0
        for name, df in self._cache.items():
            loaded[name] = {
                "rows": len(df),
                "columns": len(df.columns),
                "memory_mb": round(df.memory_usage(deep=True).sum() / (1024 * 1024), 2)
            }
            total_rows += len(df)
        return {
            "tables_loaded": len(self._cache),
            "total_records": total_rows,
            "sources": loaded
        }


# Global singleton instance
loader = EnterpriseDataLoader()
