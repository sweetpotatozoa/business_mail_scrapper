import { NextRequest, NextResponse } from 'next/server';
import { XMLParser } from 'fast-xml-parser';

export async function POST(request: NextRequest) {
  try {
    const { businessNumber } = await request.json();

    if (!businessNumber) {
      return NextResponse.json({ success: false, error: 'Business number is required' });
    }

    const cleanBizNo = businessNumber.replace(/-/g, '');
    
    // 서비스키를 디코딩해서 사용 (URLSearchParams가 자동으로 인코딩하므로)
    const decodedServiceKey = decodeURIComponent('9NXAQazweu7UWxe%2FHnlvmoa7Rux44VFY%2F%2BpFceRcQH%2FBN2mextMn5X6Kd6k85WGZ1pY3qm%2B%2FNDA2iUwYe1i85A%3D%3D');
    
    const params = new URLSearchParams({
      serviceKey: decodedServiceKey,
      pageNo: '1',
      numOfRows: '1',
      resultType: 'json',
      brno: cleanBizNo
    });

    const response = await fetch(`https://apis.data.go.kr/1130000/MllBs_2Service/getMllBsBiznoInfo_2?${params}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    
    const responseText = await response.text();
    
    // 응답 내용 콘솔에 출력 (디버깅용)
    console.log('===== API 응답 내용 =====');
    console.log('응답 길이:', responseText.length);
    console.log('응답 시작 부분:', responseText.substring(0, 500));
    console.log('응답 끝 부분:', responseText.substring(Math.max(0, responseText.length - 200)));
    console.log('========================');
    
    // HTML 응답인 경우 (오류 페이지)
    if (responseText.trim().startsWith('<')) {
      // XML 형태인지 확인
      if (responseText.includes('<?xml')) {
        // XML 파싱 시도
        const parser = new XMLParser();
        const xmlDoc = parser.parse(responseText);
        
        const resultCode = xmlDoc.response?.header?.resultCode;
        const resultMsg = xmlDoc.response?.header?.resultMsg;
        
        if (resultCode === '00') {
          // XML에서 데이터 추출
          const items = xmlDoc.response?.body?.items?.item;
          if (items) {
            const itemArray = Array.isArray(items) ? items : [items];
            if (itemArray.length > 0) {
              const item = itemArray[0];
              return NextResponse.json({
                success: true,
                bizmnNm: item.bzmnNm || '',
                rprsvNm: item.rprsvNm || '',
                operSttusCdNm: item.operSttusCdNm || '',
                lctnAddr: item.lctnAddr || '',
                rnAddr: item.rnAddr || '',
                ctpvNm: item.ctpvNm || '',
                dclrDate: item.dclrDate || '',
                rprsvEmladr: item.rprsvEmladr || '',
                crno: item.crno || '',
                prmmiMnno: item.prmmiMnno || ''
              });
            }
          }
        }
        return NextResponse.json({ success: false, error: `XML Error: ${resultMsg || 'Unknown XML error'}` });
      } else {
        // HTML 오류 페이지
        return NextResponse.json({ success: false, error: 'Received HTML error page instead of JSON' });
      }
    }
    
    // JSON 파싱 시도
    const data = JSON.parse(responseText);
    
    if (data.resultCode === '00' && data.items && data.items.length > 0) {
      const item = data.items[0];
      return NextResponse.json({
        success: true,
        bizmnNm: item.bzmnNm || '',
        rprsvNm: item.rprsvNm || '',
        operSttusCdNm: item.operSttusCdNm || '',
        lctnAddr: item.lctnAddr || '',
        rnAddr: item.rnAddr || '',
        ctpvNm: item.ctpvNm || '',
        dclrDate: item.dclrDate || '',
        rprsvEmladr: item.rprsvEmladr || '',
        crno: item.crno || '',
        prmmiMnno: item.prmmiMnno || ''
      });
    }
    
    return NextResponse.json({ success: false, error: data.resultMsg || 'No data found' });
    
  } catch (error) {
    console.error('Business detail API error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}