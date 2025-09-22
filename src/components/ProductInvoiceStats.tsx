import React, { useEffect, useState } from 'react';
import type { InvoiceItem } from '../types/invoice';
import { getProductInvoiceItemsApi } from '../api/productsApi';
import { InvoiceItemStatus } from '../constants/invoiceItemStatus.enum';
import '../styles/productStatsStyles.css'
import '../App.css'; // Assuming global styles or add a specific CSS file for stats
import PoppinsText from './PoppinsText';
import { useNavigate } from 'react-router-dom';

export interface Invoice {
  items: InvoiceItem[];
}

export interface ProductInvoiceStatsProps {
  productId: number;
  token: string;
  onStatPress: (status: keyof typeof InvoiceItemStatus | 'ALL') => void;
}

// Types for the chart
export interface VerticalBarChartProps {
  data: number[];
  labels: string[];
  colors: string[];
}

function capitalize(str: string) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

const VerticalBarChart: React.FC<VerticalBarChartProps & { screenWidth: number }> = ({ data, labels, colors, screenWidth }) => {
  const max = Math.max(...data, 1);
  // Responsive bar width and height
  let barWidth = 70, chartHeight = 140, fontSize = 10, valueFontSize = 12;
  if (screenWidth < 400) {
    barWidth = 25; chartHeight = 120; fontSize = 8; valueFontSize = 10;
  } else if (screenWidth < 1200) {
    barWidth = 45; chartHeight = 120; fontSize = 9; valueFontSize = 11;
  }
  return (
    <div className="ps-graphContainer" style={{height: chartHeight * 2, marginBottom: chartHeight * 0.06 }}>
      <div className="ps-graphTitle" style={{ fontWeight: 'bold', marginBottom: 8 }}>Graph in Carts</div>
      <div className="ps-graphInfoContainer" style={{height: chartHeight, marginBottom: chartHeight * 0.06, display: 'flex'}}>
        <div className="ps-graphBarContainer" style={{height: chartHeight, marginBottom: chartHeight * 0.06, display: 'flex'}}>
            {data.map((value: number, idx: number) => {
              const barHeight = max > 0 ? (value / max) * chartHeight * 0.8 : 0;
              return (
                <div key={labels[idx].split(' ')[0]} className="ps-graphBarsContainer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '0 8px' }}>
                  <div className="ps-graphBar" style={{ width: barWidth, backgroundColor: colors[idx], height: barHeight, marginBottom: 4 }} />
                </div>
              );
            })}
        </div>
        <div className="ps-graphLabelsContainer" style={{height: chartHeight * 0.06}}>
            {data.map((value: number, idx: number) => {
              return (
                <div key={labels[idx].split(' ')[0]} className="ps-graphDataContainer" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', margin: '0 8px' }}>
                  <span className="ps-graphLabel" style={{ fontSize }}>{capitalize(labels[idx].split(' ')[0])}</span>
                </div>
              );
            })}
        </div>
        <div className="ps-graphValuesContainer" style={{height: chartHeight * 0.06}}>
            {data.map((value: number, idx: number) => {
              return (
                <div key={labels[idx].split(' ')[0]} className="ps-graphDataContainer" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', margin: '0 8px' }}>
                  <span className="ps-graphValue" style={{ fontSize: valueFontSize }}>{value}</span>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
};


export const ProductInvoiceStats: React.FC<ProductInvoiceStatsProps> = ({ productId, token, onStatPress }) => {
  const screenWidth = window.innerWidth;
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError(null);
    getProductInvoiceItemsApi(productId, token)
      .then(product => setInvoiceItems(product.invoiceItems))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [productId, token]);

  const handleStatPress = (statusKey: keyof typeof InvoiceItemStatus | 'ALL') => {
    onStatPress(statusKey);
    const statusValue = statusKey === 'ALL' ? 'ALL' : InvoiceItemStatus[statusKey];
    navigate(`/productInvoiceItemsList/${productId}?status=${statusValue}`);
  };

  const statusList = Object.keys(InvoiceItemStatus) as Array<keyof typeof InvoiceItemStatus>;
  const normalizedItems = invoiceItems.map(item => ({
    ...item,
    invoiceItemStatus:
      statusList.find(
          s => capitalize(s) === capitalize(item.invoiceItemStatus)
        ) || capitalize(item.invoiceItemStatus)
  }));


// Processes the flat array
  const stats: Record<keyof typeof InvoiceItemStatus, number> = statusList.reduce((acc, status) => {
    acc[status] = normalizedItems
      .filter(item => item.invoiceItemStatus === status && item.invoiceId)
      .reduce((sum, item) => sum + item.quantity, 0);
    return acc;
  }, {} as Record<keyof typeof InvoiceItemStatus, number>);

    // Number of invoice items that include the product
  const invoiceItemCount = invoiceItems.length;

  const total = Object.values(stats).reduce((sum, val) => sum + val, 0);
  
  // Number of items per status (not sum of quantities, but number of lines)
  const itemCountByStatus: Record<keyof typeof InvoiceItemStatus, number> = statusList.reduce((acc, status) => {
    acc[status] = normalizedItems.filter(item => item.invoiceItemStatus === status).length;
    return acc;
  }, {} as Record<keyof typeof InvoiceItemStatus, number>);

  // Calculate percentages
  const percentages: Record<keyof typeof InvoiceItemStatus, string> = statusList.reduce((acc, status) => {
    acc[status] = total
      ? ((stats[status] / total) * 100).toFixed(1)
      : '0';
    return acc;
  }, {} as Record<keyof typeof InvoiceItemStatus, string>);

  // Colors for the chart
  const barColors = [
    '#4e73df', 
    '#1cc88a', 
    '#36b9cc', 
    '#f6c23e', 
    '#e74a3b', 
    '#858796', 
    '#5a5c69'
  ];

  const barData = statusList.map((status) => stats[status] ?? 0);
  // console.log('barData', barData);

  // Responsive styles
  let containerMargin = 20, 
    containerPadding = 10;
  let tableDirection: React.CSSProperties['flexDirection'] = 'row', 
    tableWrap: React.CSSProperties['flexWrap'] = 'nowrap', 
    tablePadding = 6;
  let cellMinWidth = 80, 
    cellMaxWidth = 160, 
    cellMargin = 0, 
    cellPadding = 0;
  if (screenWidth < 400) {
    containerMargin = 5; 
    containerPadding = 4; 
    tableDirection = 'row'; 
    tableWrap = 'wrap'; 
    tablePadding = 2;
    cellMinWidth = 60; 
    cellMaxWidth = 100; 
    cellMargin = 0; 
    cellPadding = 0;
  } else if (screenWidth < 1200) {
    containerMargin = 10; 
    containerPadding = 8; 
    tableDirection = 'row'; 
    tableWrap = 'wrap'; 
    tablePadding = 4;
    cellMinWidth = 70; 
    cellMaxWidth = 120; 
    cellMargin = 0; 
    cellPadding = 0;
  }

  if (loading) return <div className="loader-container"><span>Loading invoice stats for this product...</span></div>;
  if (error) return <div className="error-container" style={{ color: 'red' }}>{error}</div>;

return (
  <div 
    className="ps-mainContainer" 
    style={{ 
      flexDirection: screenWidth < 768 ? 'column' : 'row',
      maxHeight: 'calc(100vh - 400px)',
      overflowY: 'auto',
      alignContent: 'flex-start',
      justifyContent: screenWidth > 768 ? 'space-evenly' : 'flex-start',
      justifySelf: 'center', 
    }}>
    <div className="ps-statsContainer" style={{ margin: containerMargin, padding: containerPadding }}>
      <div className="ps-statsTitle" style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 12 }}>Statistics in Invoices</div>
      <div className="ps-itemsStatsContainer">
        <div className="ps-statsTable" style={{ display: 'flex', flexDirection: tableDirection, flexWrap: tableWrap, padding: tablePadding }}>
          <button className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }} onClick={() => handleStatPress('ALL')} aria-label="Show all invoice items">
            <PoppinsText className="ps-cellsHeader" >Invoice Items</PoppinsText>
            <PoppinsText className="ps-cellsValue">{invoiceItemCount}</PoppinsText>
          </button>
          {statusList.map((status) => (
            <button key={status} className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }} onClick={() => handleStatPress(status)} aria-label={`Show invoice items with status ${InvoiceItemStatus[status]}`}>
              <PoppinsText className="ps-cellsHeader" >{InvoiceItemStatus[status]}</PoppinsText>
              <PoppinsText className="ps-cellsValue">{itemCountByStatus[status]}</PoppinsText>
            </button>
          ))}
        </div>
      </div>
      <div className="ps-itemsStatsContainer">
        <div className="ps-statsTable" style={{ display: 'flex', flexDirection: tableDirection, flexWrap: tableWrap, padding: tablePadding }}>
          <button className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }} onClick={() => handleStatPress('ALL')} aria-label="Show total units">
            <PoppinsText className="ps-cellsHeader">Total</PoppinsText>
            <PoppinsText className="ps-cellsValue">{total}</PoppinsText>
          </button>
          {statusList.map((status) => (
            <button key={status} className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }} onClick={() => handleStatPress(status)} aria-label={`Show total units with status ${status}`}>
              <PoppinsText className="ps-cellsHeader">{capitalize(status)}</PoppinsText>
              <PoppinsText className="ps-cellsValue">{stats[status]}</PoppinsText>
            </button>
          ))}
        </div>
      </div>
      <div className="ps-itemsStatsContainer">
        <div className="ps-statsTable" style={{ display: 'flex', flexDirection: tableDirection, flexWrap: tableWrap, padding: tablePadding }}>
          <div className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }}>
            <PoppinsText className="ps-cellsHeader">% of total</PoppinsText>
            <PoppinsText className="ps-cellsValue">100%</PoppinsText>
          </div>
          {statusList.map((status) => (
            <div key={status} className="ps-cell" style={{ minWidth: cellMinWidth, maxWidth: cellMaxWidth, margin: cellMargin, padding: cellPadding }}>
              <PoppinsText className="ps-cellsHeader">{capitalize(status)}</PoppinsText>
              <PoppinsText className="ps-cellsValue">{percentages[status]}%</PoppinsText>
            </div>
          ))}
        </div>
      </div>
    </div>
    <VerticalBarChart data={barData} labels={statusList} colors={barColors} screenWidth={screenWidth} />
  </div>
  );
}

export default ProductInvoiceStats;