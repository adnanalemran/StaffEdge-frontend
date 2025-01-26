namespace LeetCode
{
    public class Solution { 
    public void ReverseString(char[] s)
    {
        int left = 0;
        int right = s.Length - 1;
        while (left < right)
        {
            char temp = s[left];
            s[left] = s[right];
            s[right] = temp;

            left++;
            right--;
        }
    }
} 


   class Program
    {
        static void Main(string[] args)
        {
            char[] input = { 'o', 'n', 't'};
            Console.WriteLine(input);
            Solution solution = new Solution();
            solution.ReverseString(input);
            Console.WriteLine("ReverseString : \t" + new string (input));

        }
    }
}
